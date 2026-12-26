// ============================================================
//  TERRAIN PACK  —  one shared set of ground for every god's land.
//  Two groups, as Kelly set them out: LANES you move along (each with a
//  speed for the shepherd and for the herd), and OBSTACLES that block.
//  "Anything labeled pond has a wall around it and is really supposed to be an
//  obstacle unless it's frozen over" (Kelly). Speeds are multipliers on normal pace.
//  Each level picks its LAND, which says which tile art it draws for each kind.
//  Source of each rule: K = Kelly said it; AI = AI assumption.
// ============================================================
(function () {
  const B = "blocks";
  const lanes = {
    // kind:            shepherd, herd,  source
    "path":            { hero: 1,   herd: 1,   src: "K" },
    "grassland":       { hero: 1,   herd: 1,   src: "AI" },
    "forest-floor":    { hero: 1,   herd: 1,   src: "AI" },
    "mountain-path":   { hero: .85, herd: .85, src: "AI" },
    "mud":             { hero: .5,  herd: .5,  src: "K" },   // "the mud slows everything down"
    "ice":             { hero: 1.5, herd: 1.5, src: "K" },   // "the ice speeds everything up"
    "frozen-pond":     { hero: 1,   herd: 1,   src: "K", slide: true },  // "when the pond is iced over, you can actually walk over it"
    "quicksand":       { hero: .3,  herd: .3,  src: "AI" },
    "hardened-lava":   { hero: 1,   herd: 1,   src: "AI" },
    "potato-bare":     { hero: 1,   herd: 1,   src: "K" },
    "potato-planted":  { hero: 1,   herd: 1,   src: "AI" },
    "potato-sprouting":{ hero: 1,   herd: 1,   src: "AI" },
    "potato-grown":    { hero: .6,  herd: .6,  src: "AI" },
    "potato-overgrown":{ hero: .3,  herd: B,   src: "K" },   // it blocks; only the llamas can mow it (AI: the shepherd wades slowly)
    "water-partial":   { hero: .5,  herd: .5,  src: "K" },   // "partial flood, which you can walk through" (speed AI)
    "water-dry":       { hero: 1,   herd: 1,   src: "K" },
    "water-stagnant":  { hero: .45, herd: .45, src: "AI" },
    // Dec 25, Dionysus (Kelly: "when you move the barrel, that section where the barrel was should be kind of slippery. And have
    // wine through it, but you should still be able to walk through it"). Speeds and how slippery (slide .8) are AI assumption.
    "wine":            { hero: 1.2, herd: 1.2, src: "K", slide: .8 },
    // Dec 25, Athena (AI assumption, from her Figma spec: "Arachne's webs slow lanes (0.4)"): a web strung across a lane
    "web":             { hero: .4,  herd: .4,  src: "AI" }
  };
  const obstacles = {
    "wall": "hedges, thorns, rocks, trees, stone walls and the border (K)",
    "fence": "herd only: the shepherd hops it, the herd can't (K)",
    "pond": "walled water, blocks everyone unless frozen over (K)",
    "water-full": "full flood, blocks everyone (K)",
    "lava": "molten or freshly pink lava, blocks everyone (K: pink when it first shows, then hardens)"
  };
  // ---------- MAZE KIT: the standard pieces every level's maze is built from (Dec 23) ----------
  // Kelly (Dec 23): "For all of the levels, do a cleanup pass where there's always hedges in each level. There's
  // always obstacles and blockers or shrines... standardize those packs of things and make sure all those levels
  // have them." The letters, counts and art below are AI assumption unless marked K. kitcheck.js checks every map.
  const kit = {
    hedge:    { letter: "#", src: "K", rule: "every maze wall and the outer border is a hedge, in Kelly's hedge art; nothing else stands in for a hedge",
                art: { default: "kit/hedge.png", winter: ["kit/hedge-winter-1.png", "kit/hedge-winter-2.png"], dry: "kit/hedge-dry.png", marsh: "kit/hedge-marsh.png", night: "kit/hedge-night.png", forest: "kit/hedge-forest.png" },
                // AI assumption: which toned copy each land takes when its level has no hedge of its own
                byLand: { "winter-meadow": "winter", marsh: "marsh", highland: "dry", andes: "dry", "deep-forest": "forest", "pine-forest": "forest", underworld: "night", "underworld-stone": "night", desert: "dry", steppe: "dry" },
                note: "a level with its own hedge art (Persephone, Pan, Hades' thorns and leaves, Cernunnos, Tapio) keeps it; the toned copies are AI assumption" },
    obstacle: { letter: "X", src: "AI", min: 3, rule: "a god-themed prop that blocks everyone, one tile or a small cluster inside a lane or dead end",
                note: "each god's own prop art; a god's own blockers that already do this job count (Tapio's trees T and rocks B, Ganesha's Vighna walls v, Rama's trees t, Vishnu's asura blockades z)" },
    fence:    { letter: "F", src: "K", min: 1, rule: "goats can't cross; the shepherd hops it",
                // Dec 23 v2 (Kelly: "I don't know if I love the fence graphic or the way that's working"). AI assumption: the v2
                // drawing, lower and lighter, posts on the tile edges so a run joins post to post; "along" is the piece for a fence
                // that runs up the screen (hedges above and below), so it no longer stands face-on across a sideways lane.
                // Kelly's originals stay as kit/fence.png and kit/fence-winter.png (v1).
                art: { default: "kit/fence-v2.png", winter: "kit/fence-winter-v2.png" },
                along: { default: "kit/fence-v2-along.png", winter: "kit/fence-winter-v2-along.png" },
                v1: { default: "kit/fence.png", winter: "kit/fence-winter.png" } },
    shrine:   { letter: "S", src: "K", min: { Easy: 1, Medium: 2, Hard: 2 }, rule: "goats brought to it are sent to the pen", art: { default: "kit/shrine.png", winter: "kit/shrine-winter.png" },
                note: "counts are AI assumption; where a god's pen waits for a clear rule, the shrine keeps the goats safe until the pen opens (AI assumption)" },
    slow:     { letters: ["m", "q", "s"], src: "K", min: 1, rule: "mud, quicksand or marsh water, whichever fits the land: it slows everyone (K: \"the mud slows everything down\")" },
    pen:      { letter: "P", src: "K", rule: "2 x 2, gate on the right, hedges on its other three sides" },
    pond:     { letters: ["O", "R", "W"], src: "K", rule: "ponds and rivers stay where a level has them; not required. A pond is walled water unless frozen" },
    glade:    { src: "AI", rule: "no 2 x 2 open plaza of plain path, except a glade a level lists on purpose (L.glades: [x, y, w, h]) for a god or creature to roam" },
    // Pushable walls (Dec 25). Kelly: "each of these mazes should have hedges and walls that you can't walk through, but
    // there should be a style of wall that when you walk against it, you can push around... the easier the level, the more
    // of the maze you can move around." and "make the push around walls some sort of symbol that we use for now that I'll
    // update in the future, but just make them all a unified symbol". So: ONE shared picture, the same in every realm.
    // Everything else here (the letter, the shares, the hold and slide times, the guard) is AI assumption.
    push:     { letter: "I", src: "K", art: "kit/push-wall.png", rule: "a wall the shepherd slides one tile by walking into it, when the tile beyond is free floor; goats and creatures treat it as a wall",
                share: { Easy: .25, Medium: .15, Hard: .08 },   // AI assumption: share of the maze's inside walls that can move
                hold: .22, slide: .28,                          // AI assumption: lean on it for a moment, then it slides in about a quarter second
                note: "a push that would cut a goat, the pen, a shrine or any of the level's pieces off from the shepherd, or a goat off from the pen, is refused (AI assumption)" }
  };
  const fenceHero = { "fence": false };
  function rule(kind) { return lanes[kind] || lanes.path; }
  window.TERRAIN = {
    lanes, obstacles, kit,
    // how slippery a kind of ground is, 0 (grip) to 1 (no grip); slide: true counts as .8 (AI assumption)
    slip(kind) { const r = lanes[kind]; return !r || !r.slide ? 0 : r.slide === true ? .8 : r.slide; },
    pace(kind, who) { const r = rule(kind)[who === "hero" ? "hero" : "herd"]; return r === B ? .3 : r; },
    blocks(kind, who) {
      if (kind in obstacles) return !(who === "hero" && kind in fenceHero);
      return rule(kind)[who === "hero" ? "hero" : "herd"] === B;
    },
    // which art each land draws for each kind (paths are relative to a level folder)
    lands: {
      meadow:      { path: ["meadow-path-1", "meadow-path-2", "meadow-path-3"], mud: "mud" },
      "winter-meadow": { path: ["snow-path-1", "snow-path-2", "snow-path-3"], mud: "ice" },
      grove:       { path: ["grove-path-1", "grove-path-2", "grove-path-3"], mud: "grove-mud" },
      underworld:  { path: ["ash-floor-v2"], "hardened-lava": "hardened-lava", lava: "lava", "pink-lava": "pink-lava" },
      "deep-forest": { path: ["forest-floor"], mud: "forest-mud" },
      "pine-forest": { path: ["pine-floor-v2"] },   // Dec 23 v2 floors (AI assumption): quieter, lighter, so characters and hedges read; v1 files kept
      andes:       { path: ["potato-bare"], potato: ["potato-bare", "potato-planted", "potato-sprouting", "potato-grown", "potato-overgrown"],
                     water: ["water-full", "water-partial", "water-dry"] },
      marsh:       { path: ["sand-path"], mud: "mud", water: ["water-full", "water-partial", "water-dry"], stagnant: "water-stagnant", still: "water-still", quicksand: "quicksand" },
      highland:    { path: ["mountain-path"], grass: "grassland", quicksand: "quicksand" },
      // Egyptian pack (Dec 24, AI assumption): desert sand paths with quicksand as the slow ground (Ra, Set, Anubis's necropolis)
      desert:      { path: ["sand-path"], quicksand: "quicksand" },
      // Mesopotamian pack (Dec 25, AI assumption): the grass steppe of Uruk, mud as the slow ground (Dumuzi's sheepfolds)
      steppe:      { path: ["grassland"], mud: "mud" },
      // Dec 25 (AI assumption): Dionysus's vineyard terraces: warm earth paths with fallen leaves, mud, and the wine a cracked barrel spills
      vineyard:    { path: ["vineyard-path-1", "vineyard-path-2"], mud: "mud", wine: "wine-puddle" }
    },
    art: (name) => "../terrain/art/" + name + ".png",
    kitArt: (file) => "../terrain/art/" + file,
    // fence v2 (Dec 23, AI assumption): a fence runs "along" the screen when hedges (or more fence) sit above and below it
    // and not left and right. tileAt(x, y) gives the engine's tile kind ("wall", "fence", ...).
    fenceAlong(tileAt, x, y) {
      const b = (dx, dy) => { const t = tileAt(x + dx, y + dy); return t === "wall" || t === "fence" || t === "pond"; };
      return b(0, -1) && b(0, 1) && !(b(-1, 0) && b(1, 0));
    },
    // draws one fence tile: across a lane face-on (posts on the tile edges, so a run shares them), or along a lane
    drawFence(ctx, across, along, px, py, T, isAlong) {
      const fit = (im, x, y, w, h) => { const k = Math.min(w / im.width, h / im.height), dw = im.width * k, dh = im.height * k; ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); };
      if (isAlong && along) { fit(along, px + T * .25, py - T * .55, T * .5, T * 1.55); return true; }
      if (across) { fit(across, px - T * .08, py - T * .1, T * 1.16, T * 1.1); return true; }
      return false;
    },
    hedgeFor(land, pick) { const h = kit.hedge.art, k = pick || kit.hedge.byLand[land] || "default"; return [].concat(h[k] || h.default).map(f => "../terrain/art/" + f); }
  };

  // ---------- PUSHABLE WALLS (Dec 25): one shared mechanic for every engine ----------
  // Rules (K = Kelly, AI = AI assumption):
  //  K  some walls can be pushed around; the easier the level, the more of the maze moves; one shared symbol for all of them.
  //  AI only the shepherd pushes. Walk straight into one and lean on it for a moment (kit.push.hold) and it slides one tile
  //     (kit.push.slide), if the tile beyond is free floor: a plain lane or slow ground with nobody on it (no wall, obstacle,
  //     fence, shrine, pen, water, other pushable wall, goat, creature or god). Goats and creatures treat it as a wall.
  //  AI the guard: a push is refused if, after it, anything the shepherd could reach before (a goat, the pen, a shrine, any of
  //     the level's own pieces) can't be reached, or a goat that had a goat route to the pen or a shrine loses it. It checks
  //     three views: the map as it is, with every tile that may open or close later (a god's wall groups, floods, burned
  //     lanes, fields) open, and with all of those shut; nothing may be lost in any of them.
  // env (from the engine): grid() the tile array; W, H; heroPass(i), goatPass(i) on the live grid; maybeOpen(i) tiles that
  //  may open later; floorOK(i) may a wall slide onto it; bodies() [{x, y, r}] everyone who stands on tiles; hero(); heroR;
  //  goatTiles() tiles of goats still to save; homes() pen and shrine tiles; keys() tiles the shepherd must keep reaching;
  //  say(t), pop(x, y, t); moved(from, to) optional, for an engine's own arrays.
  window.TERRAIN.pushWalls = function (env) {
    const K = kit.push, W = env.W, H = env.H, N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const at = new Map();          // tile -> { under } for every pushable wall standing (or arriving) there
    const slides = [];             // { from, to, t }: walls on the move
    let hold = 0, holdI = -1, holdD = null, saidT = -9, clock = 0, pushes = 0, refused = 0;
    const P = {
      at, slides, get pushes() { return pushes; }, get refused() { return refused; },
      add(i, under) { at.set(i, { under: under || "floor" }); },
      has: i => at.has(i) || slides.some(s => s.from === i),
      list: () => [...at.keys()],
      // the floor drawn under a wall (and the tile it leaves behind)
      under(i) { const b = at.get(i); if (b && !slides.some(s => s.to === i)) return b.under; const s = slides.find(s => s.from === i); return s ? s.under : b ? b.under : "floor"; },
      remap(fn) { for (const b of at.values()) b.under = fn(b.under); for (const s of slides) s.under = fn(s.under); },
      // the engine rebuilt part of the map: drop walls whose tile is no longer a wall (or put them back, by the engine's choice)
      drop(i) { const b = at.get(i); at.delete(i); return b; },
      // after an engine rebuilt tiles: a pushable wall whose tile is no longer a wall is gone (the engine opened it)
      sync() { const g = env.grid(); for (const i of [...at.keys()]) if (g[i] !== "wall" && !slides.some(s => s.to === i)) at.delete(i); },
      // reachability: before and after a candidate move must agree (see the rule above)
      // three views of the map: as it is now, with every tile that may open later open, and with all of those shut
      state() {
        const homes = new Set(env.homes()), dyn = i => !!(env.maybeOpen && env.maybeOpen(i));
        const views = { now: [i => homes.has(i) || env.heroPass(i), i => homes.has(i) || env.goatPass(i)],
          open: [i => homes.has(i) || env.heroPass(i) || dyn(i), i => homes.has(i) || env.goatPass(i) || dyn(i)],
          shut: [i => homes.has(i) || (env.heroPass(i) && !dyn(i)), i => homes.has(i) || (env.goatPass(i) && !dyn(i))] };
        const bfs = (starts, pass) => { const seen = new Set(starts), q = [...starts];
          for (let k = 0; k < q.length; k++) { const c = q[k], x = c % W, y = (c / W) | 0;
            for (const [dx, dy] of N4) { const nx = x + dx, ny = y + dy, n = ny * W + nx; if (nx >= 0 && ny >= 0 && nx < W && ny < H && !seen.has(n) && pass(n)) { seen.add(n); q.push(n); } } }
          return seen; };
        const h = env.hero(), hi = ((h.y | 0) * W + (h.x | 0)), out = {};
        // F: tiles that may open later and that the shepherd can walk up to (a god's wall group, a flood...). Keeping every one of
        // them in reach keeps every way the level opens up, so a push never leaves a route that needs a trick the level can't do.
        const edge = R => { const F = new Set(); for (const c of R) { const x = c % W, y = (c / W) | 0;
          for (const [dx, dy] of N4) { const n = (y + dy) * W + x + dx; if (x + dx >= 0 && y + dy >= 0 && x + dx < W && y + dy < H && !R.has(n) && dyn(n)) F.add(n); } } return F; };
        for (const v in views) { const R = bfs([hi], views[v][0]); out[v] = { R, G: bfs([...homes], views[v][1]), F: edge(R) }; }
        // and one view for each way the level opens up (each of a god's wall groups, floods...), with only that one open:
        // what one trick opens before a push, the same trick must still open after it
        if (env.dynGroup) { const names = new Set(); for (let i = 0; i < W * H; i++) { const n = env.dynGroup(i); if (n) names.add(n); }
          for (const n of names) { const hp = i => homes.has(i) || (env.heroPass(i) && !dyn(i)) || env.dynGroup(i) === n, gp = i => homes.has(i) || (env.goatPass(i) && !dyn(i)) || env.dynGroup(i) === n;
            const R = bfs([hi], hp); out["g:" + n] = { R, G: bfs([...homes], gp), F: new Set() }; } }
        return { views: out, keys: new Set([...env.keys(), ...homes, ...env.goatTiles()]), goats: env.goatTiles() };
      },
      // would moving the wall at `from` to `to` keep the level finishable? (it tries the move on the grid, then puts it back)
      // Nothing the shepherd reaches, and no goat's route home, may be lost in any of the three views.
      safe(from, to) {
        const g = env.grid(), a = g[from], b = g[to], before = P.state();
        g[from] = (at.get(from) || {}).under || "floor"; g[to] = "wall";
        const after = P.state();
        g[from] = a; g[to] = b;
        for (const v in before.views) { const B = before.views[v], A = after.views[v] || { R: new Set(), G: new Set(), F: new Set() };
          for (const k of before.keys) if (k !== to && B.R.has(k) && !A.R.has(k)) return false;
          for (const t of before.goats) if (B.G.has(t) && !A.G.has(t)) return false;
          for (const t of B.F) if (t !== to && !A.F.has(t) && !A.R.has(t)) return false;
        }
        return true;
      },
      free(to) {
        if (to < 0 || to >= W * H || P.has(to) || !env.floorOK(to) || env.keys().includes(to)) return false;
        const x = to % W, y = (to / W) | 0;
        for (const o of env.bodies()) { if (!o) continue; const r = (o.r || .25) + .02;
          if (o.x + r > x && o.x - r < x + 1 && o.y + r > y && o.y - r < y + 1) return false; }
        return true;
      },
      // try to slide the wall at tile i by (dx, dy): "moved", "blocked" (nothing free beyond) or "refused" (the guard)
      tryPush(i, dx, dy) {
        if (!at.has(i) || slides.some(s => s.from === i || s.to === i)) return "blocked";
        const x = i % W, y = (i / W) | 0, tx = x + dx, ty = y + dy, to = ty * W + tx;
        if (tx <= 0 || ty <= 0 || tx >= W - 1 || ty >= H - 1 || !P.free(to)) return "blocked";
        if ((env.allow && !env.allow(i, to)) || !P.safe(i, to)) { refused++; return "refused"; }
        const g = env.grid(), b = at.get(i); at.delete(i);
        at.set(to, { under: g[to] }); g[to] = "wall"; slides.push({ from: i, to, t: 0, under: b.under });
        pushes++; if (env.moved) env.moved(i, to);
        return "moved";
      },
      // finish every slide at once (tests, and engines that rebuild the map)
      settle() { while (slides.length) { const s = slides.shift(), g = env.grid(); if (g[s.from] === "wall" && !at.has(s.from)) g[s.from] = s.under; } },
      step(dt) {
        clock += dt;
        for (const s of slides) s.t += dt / K.slide;
        while (slides.length && slides[0].t >= 1) { const s = slides.shift(), g = env.grid(); if (g[s.from] === "wall" && !at.has(s.from)) g[s.from] = s.under; }
      },
      // the shepherd leans on a wall: call after the shepherd moves, with the steering input
      press(dt, ix, iy) {
        const h = env.hero(), r = env.heroR || .26; let dx = 0, dy = 0;
        if (Math.abs(ix) > .55 && Math.abs(iy) < .5) dx = Math.sign(ix); else if (Math.abs(iy) > .55 && Math.abs(ix) < .5) dy = Math.sign(iy);
        const hx = Math.floor(h.x), hy = Math.floor(h.y), i = (hy + dy) * W + hx + dx;
        const gap = dx > 0 ? hx + 1 - (h.x + r) : dx < 0 ? (h.x - r) - hx : dy > 0 ? hy + 1 - (h.y + r) : (h.y - r) - hy;
        const off = dx ? Math.abs(h.y - (hy + .5)) : Math.abs(h.x - (hx + .5));
        if ((!dx && !dy) || !at.has(i) || gap > .08 || off > .3) { hold = 0; holdI = -1; return; }
        if (holdI !== i) { holdI = i; hold = 0; }
        hold += dt; holdD = [dx, dy];
        if (hold < K.hold) return;
        hold = -K.slide;   // one push per lean: keep leaning and it goes on after this slide
        const res = P.tryPush(i, dx, dy);
        if (res === "moved") { if (env.pop) env.pop(h.x + dx * .6, h.y + dy * .6, "push!"); }
        else if (clock - saidT > 2.5) { saidT = clock;
          if (env.say) env.say(res === "refused" ? "This wall won't slide that way: it would shut off a goat or the pen." : "This wall won't slide: something is on the other side."); }
      },
      // draw every pushable wall (call after the floor tiles; under tiles are drawn by the engine as floor)
      draw(ctx, T, img) {
        const lean = holdI >= 0 && hold > 0 ? Math.min(1, hold / K.hold) * .06 : 0;
        const one = (x, y) => {
          ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.fillRect(x * T + T * .06, y * T + T * .12, T * .92, T * .9);
          if (img && img.ok !== false && img.width) ctx.drawImage(img, x * T - T * .02, y * T - T * .02, T * 1.04, T * 1.04);
          else { ctx.fillStyle = "#ffd75e"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(2, T / 14); ctx.fillRect(x * T + T * .08, y * T + T * .08, T * .84, T * .84); ctx.strokeRect(x * T + T * .08, y * T + T * .08, T * .84, T * .84); }
        };
        const moving = new Set(slides.map(s => s.to));
        for (const i of at.keys()) if (!moving.has(i)) { let x = i % W, y = (i / W) | 0; if (i === holdI && holdD) { x += holdD[0] * lean; y += holdD[1] * lean; } one(x, y); }
        for (const s of slides) { const e = 1 - Math.pow(1 - Math.min(1, s.t), 2), fx = s.from % W, fy = (s.from / W) | 0, tx = s.to % W, ty = (s.to / W) | 0; one(fx + (tx - fx) * e, fy + (ty - fy) * e); }
      },
      miniColor: "#ffd75e"
    };
    return P;
  };
})();
