// ============================================================
//  PACK KIT (Dec 28): what the gods outside the Greek pack share, on top of the version 2 engine (v2/engine.js, unchanged).
//  Kelly (Dec 28, by voice): "If we've got graphics for it, I want it working. If we've got a lo-fi for it, I want it working."
//  A level folder is <god>-v2/ as before: index.html, assets.js, levels.js, god.js, art/. Its god.js calls PACK.god({ ... })
//  with that god's own pieces and rules; the few things only that god does are functions in the same file. Every god has its
//  own three mazes (levels.js, made by tools/packs/build.mjs from the god's own maze recipe, then checked and played by
//  tools/packs/sim.mjs).
//  Load order: nav.js, terrain.js, floors.js, assets.js, levels.js, v2/packs.js, god.js, v2/engine.js, v2/pad.js.
//
//  THE CONFIG (numbers may be [easy, medium, hard])
//   land    { path, slow, slowKind, hedge }   floor names from terrain/floors.js; slowKind the terrain.js kind for m squares
//   halves  two of { id, label, secs, bar, pill, flash, tint }
//   pieces  { LETTER: piece }, a letter on the map each. roles:
//     god    strolls (speed, range); aura { r, fear (per second, minus calms), wake }
//     mob    move: stroll | hunt | lap | fly | hero | still; sight, ring, does: eat | faint | scare | scatter | freeze | nap | take
//            (take carries the goat to: a letter, "far" or "pen"); every (flyers: seconds between trips); when: a half's id
//            lure { r, secs, every }; shoo: it backs off when you walk right up to it (never a push or a block)
//     item   need: it counts toward the pen; carry + to: bring it to that letter; back: seconds until it returns; got(K, it)
//     spot   a thing on the map: near(K, it, dt), enter(K, it); aura; shelter; solid: stands in the hedge line; visit: walking up to it
//            counts toward the pen (work: seconds you stay beside it first)
//     tile   a kind of ground or wall: kind (a terrain.js kind or a function of K), floor (a floors.js name or a function), img
//   lock    { what, n, shut, open }: the pen opens once n are in (K.got)
//   stop    { at: letter, range }: the one stop, the first time you meet it
//   init, step, mind (one goat, each frame), turn, under, over: this god's own code
//  Kelly's rules kept for every level: nothing blocks or pushes the shepherd ("I should be able to walk past her, but the goats
//  can't"); hedges, obstacles, fences, shrines and pushable walls in every maze; "a different goat per god", Kelly's Persephone goat
//  where none is drawn; the thumb controls and the hooks the iPhone app uses are the engine's.
//  AI assumptions: every number here, "walk right up to a hunter and it backs off", and the look of rings, tags and weather.
// ============================================================
window.PACK = (() => {
  let E = null, L = null, C = null, K = null, seen = {}, dark = null, darkCv = null, turned = null, met = false, lockSaid = 0;
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], rnd = n => (Math.random() * n) | 0;
  const lv = v => Array.isArray(v) ? v[Math.min(v.length - 1, L ? L.n : 1)] : v;
  // the storyteller's line on the maze itself (E.say's strip under the maze isn't on a phone), wrapped to rows of about 46 letters
  let notes = 0; const say = t => { E.say(t); const rows = [""]; for (const w of t.split(" ")) { if ((rows.at(-1) + " " + w).length > 46 && rows.at(-1)) rows.push(w); else rows.push((rows.pop() + " " + w).trim()); } const id = "note" + ++notes; SPEECH.lines[id] = { who: "storyteller", text: rows, when: "something happens" }; E.speak(id, null); };
  const out = g => g && g.st !== "dead" && g.st !== "saved" && g.st !== "shrine" && g.st !== "taken" && E.tileAt(g.x, g.y) !== "pen";
  const free = g => out(g) && g.st !== "held" && g.st !== "fainted";
  const src = n => n && (n.includes("/") ? n : "art/" + n + ".png");
  const pic = (o, t) => { const p = o.p.img; if (!p) return null; if (typeof p === "string") return E.art(src(p));
    const wa = o.act > 0 && p.act ? p.act : o.mv && p.walk ? p.walk : p.idle || p.walk, want = typeof wa === "function" ? wa(K, o) : wa, f = [].concat(want); return E.art(src(f[Math.floor(t * (p.fps || 6)) % f.length])); };

  function god(cfg) {
    C = cfg; const ST = window.STORY || {}; (ST.halves || []).forEach((h, i) => Object.assign(C.halves[i], h));   // names and lengths that come from the pack's Figma file (levels.js)
    if (ST.ring) for (const p of Object.values(C.pieces)) if (p.ring === "figma") p.ring = ST.ring; const tiles = {}, letters = {}, pcs = C.pieces || {};
    for (const [c, p] of Object.entries(pcs)) {
      if (p.role === "tile") { tiles[p.tile || (p.tile = "t_" + c)] = p; letters[c] = p.tile; }
      else letters[c] = p.solid ? "wall" : p.ground || "floor";
    }
    // ---------- K: what a god's own code can use ----------
    K = {
      get E() { return E; }, get L() { return L; }, get hero() { return E.hero; }, get flock() { return E.flock; }, get goats() { return E.goats; }, lv, rnd, out, free, say,
      all: c => K.things.filter(o => c.includes(o.c)), one: c => K.things.find(o => c.includes(o.c)), things: [], got: 0, carry: null, wind: null, strikes: [], timers: [], lights: [], flags: {}, extra: [],
      get phase() { return E.phaseId; }, get night() { return !!dark; },
      need: () => C.lock ? lv(C.lock.n) || K.things.filter(o => o.p.need || o.p.visit).length : 0,
      locked: () => C.shut ? !!C.shut(K) : !!C.lock && K.got < K.need(),
      after: (t, fn) => K.timers.push({ t, fn }),
      drop(g) { const i = E.flock.indexOf(g); if (i >= 0) E.flock.splice(i, 1); },
      hold(g, secs, look, then) { if (!out(g)) return; K.drop(g); g.st = "held"; g.hold = secs; g.look = look; g.then = then; g.mv = false; },
      lead(g, to, secs, then) { if (!free(g)) return; K.drop(g); g.st = "led"; g.to = to; g.ledT = secs; g.then = then; g.fld = null; },
      join(g) { if (E.flock.includes(g)) return; g.st = "follow"; E.flock.push(g); },
      scatter(g, t = 2.2) { if (!free(g)) return; K.drop(g); g.st = "scatter"; g.t = t; g.spot = E.scatterSpot(g); g.fear = Math.min(95, g.fear + 30); },
      calm(g, n = 60) { g.fear = Math.max(0, g.fear - n); },
      wake(g) { if (g.st === "fainted") { g.st = "idle"; g.fear = 0; E.pop(g.x, g.y, "up!"); } },
      back(g, x, y) { g.st = "idle"; g.fear = 0; g.x = x; g.y = y; g.grace = 2; E.puff(x, y); },
      near: (o, r, f = free) => E.goats.filter(g => f(g) && E.dist(g, o) < r),
      open(o, lo = 3, hi = 8) { return E.spotNear(o, lo, hi) || { x: Math.floor(o.x), y: Math.floor(o.y) }; },
      randomPath(ok) { const o = []; for (let y = 1; y < E.H - 1; y++) for (let x = 4; x < E.W - 1; x++) if (E.tileAt(x, y) === "floor" && !(E.push && E.push.has(y * E.W + x)) && (!ok || ok(x, y))) o.push({ x: x + .5, y: y + .5 }); return o[rnd(o.length)] || { x: E.hero.x, y: E.hero.y }; },
      add(x, y, o = {}) { const g = Object.assign({ x, y, fear: 0, st: "idle", t: 0, face: 1, grace: 0, stuck: 0, id: E.goats.length }, o); E.goats.push(g); E.puff(x, y); return g; },
      thing(c, x, y) { const o = make(c, x, y); K.things.push(o); return o; },
      gone(o) { const i = K.things.indexOf(o); if (i >= 0) K.things.splice(i, 1); },
      strike(o) { K.strikes.push(Object.assign({ t: o.wait || 1.2, r: 1.2, does: "faint" }, o)); },
      hit, count(n = 1) { const was = K.locked(); K.got += n; if (was && !K.locked()) { E.popBig(E.hero.x, E.hero.y, "PEN OPEN!"); E.shake = .2; if (C.lock && C.lock.open) say(C.lock.open); E.speak("open", null); } },
      retile(test, to) { for (let i = 0; i < E.grid.length; i++) if (test(E.grid[i], i % E.W, (i / E.W) | 0)) E.grid[i] = to; K.fields = {}; if (GOD.mapChanged) GOD.mapChanged(); },
      set(x, y, t) { E.grid[(y | 0) * E.W + (x | 0)] = t; K.fields = {}; },
      field(o) { const i = E.idx(o.x, o.y), c = K.fields[i]; if (c && E.time - c.t < 1.5) return c.f; const f = E.distField(o); K.fields[i] = { f, t: E.time }; return f; }, fields: {},
      dark(o) { dark = o; },
      // can everyone still get home? (asked before a hedge closes)
      sound() { const f = E.distField(K.gate()); for (const o of [E.hero, ...E.goats.filter(out), ...K.things.filter(o => o.on && !o.p.solid && o.p.move !== "fly" && (o.p.role === "item" || o.p.role === "spot"))]) if (f[E.idx(o.x, o.y)] > 1e8 && E.tileAt(o.x, o.y) === "floor") return false; return true; },
      // a run of hedges in one row opens, and closes again after secs (never on anyone); returns the squares
      lane(y, x0, x1, secs) { const l = []; for (let x = Math.max(8, x0); x <= Math.min(E.W - 2, x1); x++) { const i = y * E.W + x; if (E.grid[i] === "wall" && !E.push.has(i) && L.map[y][x] === "#") { E.grid[i] = "floor"; l.push(i); if (x % 2) E.puff(x + .5, y + .5, 5, 1); } } K.fields = {}; const shut = () => { let left = []; for (const i of l) { if (E.grid[i] !== "floor") continue; if (E.idx(E.hero.x, E.hero.y) === i || E.goats.some(g => out(g) && E.idx(g.x, g.y) === i)) left.push(i); else { E.grid[i] = "wall"; if (!K.sound()) { E.grid[i] = "floor"; left.push(i); } } } K.fields = {}; l.length = 0; l.push(...left); if (left.length) K.after(1.5, shut); }; if (secs) K.after(secs, shut); return l.slice(); },
      // over the hedges for a while (a cloak, a cloud, a great bird); the outside edge still holds, and he comes down on open ground
      flyover(secs) { K.flags.fly = E.time + secs; K.flags.flew = 1; },
      // the shepherd is knocked flat, wipes his face, and so on: he stays put for a moment (pic: a picture of him)
      stun(secs, pics, fps) { E.TUNE.accel = 0; E.hero.vx = E.hero.vy = 0; const s = ASSETS.sprites.shepStand; if (!K.shep) K.shep = Object.assign({}, s); if (pics) { s.frames = [].concat(pics).map(src); s.fps = fps || 2; } K.stunT = secs; },
      // water over the maze: shallow, then deep with a little island under everyone, then shallow, then gone (Kelly's flood)
      flood(o) { if (K.fl) K.dry(); K.fl = Object.assign({ t: 0, rise: 2, hold: 6, fall: 2.5, deep: true }, o); K.fl.old = E.grid.slice(); K.fl.stage = "rise"; const keep = o.keep; for (let i = 0; i < E.grid.length; i++) if ((E.grid[i] === "floor" || E.grid[i] === "mud") && i % E.W > 6 && (!keep || !keep(i % E.W, (i / E.W) | 0))) E.grid[i] = "sea"; },
      dry() { const f = K.fl; if (!f) return; for (let i = 0; i < E.grid.length; i++) if (E.grid[i] === "sea" || E.grid[i] === "isle") E.grid[i] = f.old[i]; K.fl = null; K.fields = {}; if (f.done) f.done(K); },
      // some of the maze's inside walls move: n open, n others close, and nothing is ever cut off
      reshape(n, box) {
        const W = E.W, g = E.grid, ok = (x, y) => x > 7 && x < W - 1 && y > 0 && y < E.H - 1 && (!box || Math.hypot(x + .5 - box.x, y + .5 - box.y) < box.r), taken = new Set([...E.goats.filter(out), E.hero, ...K.things.filter(o => o.p.role !== "mob" || o.p.move !== "fly")].map(o => E.idx(o.x, o.y)));
        const whole = () => { const f = E.distField(K.gate()); for (const o of [E.hero, ...E.goats.filter(out), ...K.things.filter(o => o.on && !o.p.solid && o.p.move !== "fly")]) if (f[E.idx(o.x, o.y)] > 1e8 && !E.goatBlocks(E.tileAt(o.x, o.y))) return false; for (let i = 0; i < g.length; i++) if (g[i] === "shrine" && f[i] > 1e8) return false; return true; };
        const walls = [], path = []; for (let y = 1; y < E.H - 1; y++) for (let x = 8; x < W - 1; x++) { const i = y * W + x; if (!ok(x, y) || E.push.has(i) || taken.has(i)) continue; const c = L.map[y][x]; if (g[i] === "wall" && !(pcs[c] && pcs[c].solid)) walls.push(i); else if (g[i] === "floor") path.push(i); }
        const mix = a => a.sort(() => Math.random() - .5), moved = []; let a = 0, b = 0;
        for (const i of mix(walls)) { if (a >= n) break; const x = i % W, op = N4.filter(([p, q]) => g[i + p + q * W] === "floor").length; if (op < 2) continue; g[i] = "floor"; moved.push(i); a++; }
        for (const i of mix(path)) { if (b >= a) break; g[i] = "wall"; if (whole()) { b++; moved.push(i); } else g[i] = "floor"; }
        K.fields = {}; for (const i of moved) E.puff(i % W + .5, ((i / W) | 0) + .5, 5, .9); return moved;
      }, seenOnce(k) { if (seen[k]) return false; seen[k] = 1; return true; },
      go(o, to, sp, dt) { const p = E.downhill(o, K.field(to), to), dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy); if (d < .03) return true; const mv = Math.min(d, sp * dt * E.groundPace(o)); o.x += dx / d * mv; o.y += dy / d * mv; if (Math.abs(dx) > .02) o.face = Math.sign(dx); o.mv = true; return E.dist(o, to) < .3; },
      fly(o, to, sp, dt) { const dx = to.x - o.x, dy = to.y - o.y, d = Math.hypot(dx, dy); if (d < .08) return true; const mv = Math.min(d, sp * dt); o.x += dx / d * mv; o.y += dy / d * mv; if (Math.abs(dx) > .02) o.face = Math.sign(dx); o.mv = true; return d - mv < .08; }
    };
    function make(c, x, y) { const p = pcs[c]; return { c, p, x: x + .5, y: y + .5, hx: x + .5, hy: y + .5, tx: x, ty: y, px: -1, py: -1, rest: 0, t: rnd(30) / 10, face: 1, on: true, act: 0, wait: lv(p.first != null ? p.first : p.every != null ? (Array.isArray(p.every) ? p.every.map(v => v * .6) : p.every * .6) : 0) }; }
    const does = p => typeof p.does === "function" ? null : p.does;
    function hit(g, how, o) {   // what happens to a goat; how: a word or a function
      if (!out(g) || g.grace > 0 && how !== "calm") return false;
      if (typeof how === "function") return how(K, g, o) !== false;
      const n = o && o.p ? o.p.name.toLowerCase().replace(/^the /, "") : "it";
      if (how === "eat") { if (E.dist(E.hero, g) > 9.5) return false;   // nobody is taken off the screen, where you could not have helped
        E.puff(g.x, g.y); E.kill(g, (o && o.p && o.p.eat) || "was caught by the " + n, n); }
      else if (g.st === "fainted" || g.st === "held") return false;
      else if (how === "faint") E.faint(g, 3, true);
      else if (how === "scare") g.fear = Math.min(100, g.fear + 60);
      else if (how === "scatter") K.scatter(g);
      else if (how === "freeze") K.hold(g, 4, "brr");
      else if (how === "nap") K.hold(g, 4, "zzz");
      return true;
    }
    const active = o => o.on && (!o.p.when || (typeof o.p.when === "function" ? o.p.when(K, o) : o.p.when === E.phaseId));

    // ---------- creatures ----------
    function mob(o, dt) {
      const p = o.p, sp = lv(p.speed) || 1.2; o.mv = false; o.act = Math.max(0, o.act - dt); o.rest = Math.max(0, o.rest - dt);
      if (o.stun > 0) { o.stun -= dt; return; }
      if (p.brain && p.brain(K, o, dt) === true) return;
      if (o.carry) return carry(o, dt);
      if (p.move === "fly" && p.every) return trip(o, dt);
      if (p.shoo !== false && (typeof p.shoo !== "function" || p.shoo(K, o)) && does(p) && p.move === "hunt" && E.dist(o, E.hero) < .85 && o.rest <= 0) { o.rest = 3.5; o.flee = 1.4; E.pop(o.x, o.y, "!"); }
      if (o.flee > 0) { o.flee -= dt; if (p.water) return; }
      let tgt = null;
      if ((p.move === "hunt") && o.rest <= 0) { let bd = lv(p.sight) || 5; for (const g of E.goats) if (free(g) && g.grace <= 0) { const d = E.dist(o, g); if (d < bd && (p.nose || E.canHear(o, g))) { bd = d; tgt = g; } } }
      if (tgt && !p.water) K.go(o, tgt, sp * (p.dash || 1.25), dt);
      else if (p.move === "lap") lap(o, sp, dt);
      else if (p.move === "hero") { if (E.dist(o, E.hero) > (p.gap || 1.1)) K.go(o, E.hero, sp, dt); }
      else if (p.move === "fly") { if (!o.goal || K.fly(o, o.goal, sp, dt)) o.goal = K.randomPath((x, y) => Math.abs(x - o.hx) < (p.range || 8)); }
      else if (p.move !== "still") { const ok = p.water ? t => t === p.water : undefined; if (!o.home) o.home = E.homeAround(o, lv(p.range) || 6, ok); const bx = o.x; E.stroll(o, sp, dt, o.home, ok); if (Math.abs(o.x - bx) > .002) o.face = Math.sign(o.x - bx); o.mv = true; }
      if (p.lure) lure(o, dt);
      if (p.does && p.ring && o.rest <= 0) for (const g of E.goats) {
        if (!out(g) || g.grace > 0 || E.dist(g, o) > lv(p.ring) || (!p.through && !E.canHear(o, g))) continue;
        if (p.does === "take") { if (free(g)) { take(o, g); break; } }
        else if (hit(g, p.does, o)) { o.act = .8; if (p.cool !== 0) { o.rest = lv(p.cool) || 3; E.pop(o.x, o.y, p.word || "!"); break; } }
      }
    }
    function lap(o, sp, dt) {   // up and down its own lane, never slowing
      if (!o.dir) o.dir = 1; const nx = Math.floor(o.x + o.dir * .55), ty = Math.floor(o.y), t = E.tileAt(nx, ty);
      if (!(E.walks(t) || t === "shrine" || tiles[t] && !E.heroBlocks(t)) || E.push.has(ty * E.W + nx)) { o.dir *= -1; o.face = o.dir; return; }
      o.x += o.dir * sp * dt; o.face = o.dir; o.mv = true;
    }
    function take(o, g) { K.drop(g); g.st = "taken"; o.carry = g; o.act = 9; const to = o.p.to; const sp = to && to !== "far" && to !== "pen" ? K.one(to) : null;
      o.goal = to === "pen" ? gatePos() : sp ? { x: sp.x, y: sp.y } : K.randomPath((x, y) => Math.hypot(x - o.x, y - o.y) > 6 && Math.hypot(x - o.x, y - o.y) < 16); E.pop(g.x, g.y, o.p.word || "hey!"); if (o.p.takeSay && K.seenOnce("take" + o.c)) say(o.p.takeSay); }
    function carry(o, dt) {
      const g = o.carry; if (g.st !== "taken") { o.carry = null; return; }
      const there = o.p.move === "fly" ? K.fly(o, o.goal, lv(o.p.haul) || 3, dt) : K.go(o, o.goal, lv(o.p.haul) || 1.8, dt); g.x = o.x; g.y = o.y; o.act = 1;
      const saved = !o.p.kind && E.dist(o, E.hero) < .9;
      if (saved || there) { o.carry = null; o.rest = lv(o.p.cool) || 5; o.act = 0; g.st = "idle"; g.grace = 2.5; if (saved) { K.join(g); E.pop(g.x, g.y, "got you!"); } else if (o.p.drop) o.p.drop(K, g, o); else { const q = E.goatBlocks(E.tileAt(g.x, g.y)) ? E.nearestOpen(g) : g; g.x = q.x; g.y = q.y; g.fear = o.p.kind ? 0 : 40; } }
    }
    function trip(o, dt) {   // a flyer: waits, then flies to a goat (yours first) and does its thing
      if (o.prey) { const g = o.prey; if (!free(g)) { o.prey = null; return; }
        if (!o.p.kind && E.dist(o, E.hero) < .8 && E.dist(g, E.hero) < 1.2) { o.prey = null; o.wait = lv(o.p.every); E.pop(o.x, o.y, "shoo!"); return; }
        if (K.fly(o, g, lv(o.p.speed) || 3.4, dt)) { o.prey = null; o.wait = lv(o.p.every); if (o.p.does === "take") take(o, g); else { hit(g, o.p.does, o); if (o.p.ring) for (const q of K.near(o, lv(o.p.ring))) hit(q, o.p.does, o); o.act = .8; } } return; }
      const w = 7, a = E.time * .5 + o.hx; K.fly(o, { x: o.hx + Math.sin(a) * w * .5, y: Math.max(1.2, Math.min(E.H - 1.2, o.hy + Math.sin(a * 1.7) * 1.5)) }, 1.8, dt);
      if ((o.wait -= dt) <= 0) { const list = (E.flock.length ? E.flock : E.goats).filter(g => free(g) && g.grace <= 0 && E.dist(g, o) < (lv(o.p.sight) || 16)); if (list.length) { o.prey = list[rnd(list.length)]; E.pop(o.x, o.y, o.p.cry || "!"); } else o.wait = 2; }
    }
    function lure(o, dt) { const l = o.p.lure; o.lw = (o.lw == null ? lv(l.first || 5) : o.lw) - dt;
      if (o.lw <= 0 && !o.ln) { o.ln = lv(l.secs) || 5; o.act = o.ln; E.pop(o.x, o.y, l.word || "la la"); for (const g of K.near(o, lv(l.r))) if (l.through || E.canHear(o, g)) K.lead(g, o, o.ln, l.then); }
      if (o.ln > 0 && (o.ln -= dt) <= 0) { o.ln = 0; o.lw = lv(l.every) || 14; } }

    // ---------- items and spots ----------
    function item(o, dt) {
      const p = o.p; if (o.hid > 0) { if ((o.hid -= dt) <= 0) { o.on = true; E.puff(o.x, o.y); } return; }
      if (!o.on || K.carry === o) return;
      if (E.dist(o, E.hero) < (p.r || .62)) {
        if (p.carry) { if (K.carry) return; K.carry = o; E.pop(o.x, o.y, p.pop || p.name.toLowerCase()); if (p.say) say(p.say); return; }
        o.on = false; E.puff(o.x, o.y, 5, .8); E.pop(o.x, o.y, p.pop || "+1 " + p.name.toLowerCase()); if (p.say) say(p.say); if (p.need) K.count(); if (p.got) p.got(K, o); if (p.back) o.hid = lv(p.back);
      }
    }
    function spot(o, dt) {
      const p = o.p, d = E.dist(o, E.hero), r = p.r || (p.solid ? 1.3 : .7); o.act = Math.max(0, o.act - dt); if (p.near) p.near(K, o, dt, d);
      if (p.visit && !o.used && d < r) { o.work = (o.work || 0) + dt; if (o.work >= (lv(p.work) || 0)) { o.used = 1; o.act = 1.5; E.popBig(o.x, o.y, p.pop || "yes!"); E.puff(o.x, o.y, 6, 1); if (p.say && K.seenOnce("say" + o.c)) say(p.say); K.count(); if (p.got) p.got(K, o); } }
      if (d < r && !o.was) { o.was = true; if (!accept(o) && p.enter) p.enter(K, o); }
      else if (d > r + .3) o.was = false;
    }
    // whoever a carried thing is for takes it when you walk up: a spot, a god or a creature
    function accept(o) { const it = K.carry; if (!it || it.p.to !== o.c || (o.p.once && o.used)) return false; K.carry = null; it.on = false; o.used = (o.used || 0) + 1; E.popBig(o.x, o.y, o.p.pop || "yes!"); if (it.p.need) K.count(); if (o.p.gave) o.p.gave(K, o, it); return true; }
    function aura(o, dt) { const a = o.p.aura; if (!a) return; for (const g of E.goats) if (out(g) && E.dist(g, o) < lv(a.r)) { if (a.fear) g.fear = Math.max(0, Math.min(100, g.fear + a.fear * dt)); if (a.wake) K.wake(g); } }
    const gatePos = () => { const b = pen(); return { x: b.x + b.w + .5, y: b.y + b.h - .5 }; };
    let penB = null; const pen = () => { if (penB && penB.L === L) return penB; let x0 = 99, y0 = 99, x1 = 0, y1 = 0; L.map.forEach((r, y) => [...r].forEach((c, x) => { if (c === "P") { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } })); return penB = { L, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }; };
    K.gate = gatePos;
    function settle() {   // when ground shuts under someone, they step to the nearest open square
      if (E.heroBlocks(E.tileAt(E.hero.x, E.hero.y)) && E.tileAt(E.hero.x, E.hero.y) !== "wall") { const q = E.nearestOpen(E.hero); if (q) { E.hero.x = q.x; E.hero.y = q.y; } }
      for (const g of E.goats) if (out(g)) { const t = E.tileAt(g.x, g.y); if ((tiles[t] || t === "sea") && E.goatBlocks(t)) { const q = E.nearestOpen(g); if (q) { g.x = q.x; g.y = q.y; if (C.splash) hit(g, C.splash); } } }
    }

    // ---------- drawing ----------
    const lab = (o, x, y) => { if (o.p.own || !o.p.name) return; const { ctx, T } = E, f = Math.max(8, T * .19), nm = o.p.label ? o.p.label(K, o) : o.p.name; ctx.save(); ctx.font = `700 ${f}px Inter, system-ui, sans-serif`; ctx.textAlign = "center"; ctx.lineWidth = f * .28; ctx.strokeStyle = "rgba(251,246,230,.92)"; ctx.fillStyle = "#1d1b18"; ctx.strokeText(nm, x, y); ctx.fillText(nm, x, y); ctx.restore(); };
    function ringOf(o) { const p = o.p; if (!p.ring || !p.does || p.hideRing || !active(o)) return; const { ctx, T } = E, good = p.kind; ctx.save(); ctx.globalAlpha = o.rest > 0 ? .3 : 1; ctx.strokeStyle = good ? "rgba(40,120,60,.8)" : "rgba(190,40,30,.8)"; ctx.fillStyle = good ? "rgba(60,160,80,.08)" : "rgba(190,40,30,.08)"; ctx.lineWidth = Math.max(2, T / 18); ctx.setLineDash([T * .2, T * .14]); ctx.beginPath(); ctx.arc(o.x * T, o.y * T, lv(p.ring) * T, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
    function auraOf(o) { const a = o.p.aura || (o.p.lure && o.ln > 0 ? { r: o.p.lure.r, col: "194,24,91" } : null); if (!a || a.hide) return; const { ctx, T } = E, c = a.col || (a.fear > 0 ? "190,60,30" : "250,215,110"); const r = lv(a.r) * T, g = ctx.createRadialGradient(o.x * T, o.y * T, r * .2, o.x * T, o.y * T, r); g.addColorStop(0, `rgba(${c},.34)`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o.x * T, o.y * T, r, 0, 7); ctx.fill(); }
    function drawOne(o) {
      const { ctx, T } = E, p = o.p, fly = p.move === "fly" && !o.landed, h = T * (lv(p.h) || (p.role === "god" ? 1.5 : p.role === "item" ? .8 : 1.1)), bob = p.role === "item" ? Math.sin(E.time * 3 + o.hx) * T * .05 : o.mv ? Math.abs(Math.sin(E.time * 9 + o.hx)) * T * .04 : 0, x = o.x * T, foot = (o.y + (p.role === "item" ? .3 : .42)) * T, up = fly ? T * .5 : 0;
      if (p.draw) return p.draw(K, o, x, foot, h);
      const im = pic(o, E.time + o.hx); if (p.role !== "spot" || !p.flat) E.shadow(x, foot - T * .03, T * Math.min(.42, h / T * .3));
      if (p.role === "item") { const g = ctx.createRadialGradient(x, foot - h * .4, T * .05, x, foot - h * .4, T * .6); g.addColorStop(0, "rgba(255,214,70,.6)"); g.addColorStop(1, "rgba(255,214,70,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, foot - h * .4, T * .6, 0, 7); ctx.fill(); }
      ctx.save(); if (p.alpha) ctx.globalAlpha = p.alpha(K, o); else if (o.stun > 0 || o.rest > 0 && p.role === "mob" && !o.carry) ctx.globalAlpha = .62;
      if (im) { const w = h * im.width / im.height, k = Math.min(1, T * (lv(p.w) || 2.2) / w); E.drawFeet(im, x, foot - up - bob, h * k, p.flip === false ? false : (o.face < 0) !== !!p.left); }
      else { ctx.fillStyle = "#fbf6e6"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, foot - h * .4, T * .3, 0, 7); ctx.fill(); ctx.stroke(); }
      ctx.restore(); if (p.role === "spot" && o.used) { ctx.fillStyle = "rgba(255,214,70,.9)"; ctx.beginPath(); ctx.arc(x + T * .34, foot - h * .9, T * .13, 0, 7); ctx.fill(); }
      if (p.visit && p.work && o.work > 0 && !o.used) { ctx.save(); ctx.lineWidth = T * .1; ctx.strokeStyle = "#0b0805"; ctx.beginPath(); ctx.arc(x, foot - h * .5, T * .55, 0, 7); ctx.stroke(); ctx.strokeStyle = "#f2c230"; ctx.lineWidth = T * .07; ctx.beginPath(); ctx.arc(x, foot - h * .5, T * .55, -1.57, -1.57 + 6.283 * Math.min(1, o.work / lv(p.work))); ctx.stroke(); ctx.restore(); }
      lab(o, x, foot + T * .14);
      if (o.stun > 0) tag(x, foot - h - T * .1, "zzz");
    }
    const tag = (x, y, t, col = "#1d1b18") => { const { ctx, T } = E; ctx.save(); ctx.font = `800 ${T * .26}px Inter, sans-serif`; ctx.textAlign = "center"; ctx.lineWidth = T * .06; ctx.strokeStyle = "#fbf6e6"; ctx.fillStyle = col; ctx.strokeText(t, x, y); ctx.fillText(t, x, y); ctx.restore(); }; K.tag = tag;
    const floorOf = t => { if (t === "sea") return K.fl && K.fl.stage === "deep" ? "deep-water" : "shallow-water"; if (t === "mud") return C.land.slow || "mud"; const p = tiles[t]; return p ? (typeof p.floor === "function" ? p.floor(K) : p.floor) || null : null; };
    let ident = null;
    function drawTiles() {
      const { ctx, T, W, H } = E, A = E.assets, push = E.push; if (!ident) { ident = {}; for (const n in FLOORS.F) ident[n] = n; }
      const path = typeof C.land.path === "function" ? C.land.path(K) : C.land.path;
      FLOORS.engine(E, { path, on: ident, kind: (x, y) => { const i = y * W + x; return floorOf(push.has(i) ? push.under(i) : E.grid[i]); } });
      if (C.under) C.under(K);
      const inside = [].concat(A.walls.inside), edge = [].concat(A.walls.edge), cols = [].concat(A.walls.columns);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, k = E.grid[i], px = x * T, py = y * T, h = E.tileHash(x, y); if (push.has(i)) continue;
        const p = tiles[k]; if (p) { if (p.tint) { ctx.fillStyle = p.tint; ctx.beginPath(); ctx.roundRect(px + T * .04, py + T * .04, T * .92, T * .92, T * .16); ctx.fill(); ctx.strokeStyle = "rgba(20,40,70,.55)"; ctx.lineWidth = Math.max(1.5, T / 26); ctx.stroke(); } const f = typeof p.img === "function" ? p.img(K, x, y) : p.img; if (f) { const im = E.art(src(Array.isArray(f) ? f[h % f.length] : f)); if (im) { if (p.fill) ctx.drawImage(im, px, py, T + .5, T + .5); else E.drawFit(im, px - T * .02, py - T * .06, T * 1.04, T * 1.06); } } if (p.mark && p.mark(K)) tag(px + T / 2, py + T * .6, p.mark(K)); continue; }
        if (k !== "wall") continue; const c = L.map[y][x], P = pcs[c];
        if (P && P.solid) continue;
        if (c === "X") { E.shadow(px + T / 2, py + T * .86, T * .42); E.drawFit(E.art(cols[h % cols.length]), px - T * .06, py - T * .1, T * 1.12, T * 1.12); continue; }
        const brd = x === 0 || y === 0 || x === W - 1 || y === H - 1, list = brd ? edge : inside, im = E.art(list[(x * 7 + y * 13) % list.length]);
        if (im) { if (A.walls.soft) { ctx.fillStyle = A.walls.soft; ctx.fillRect(px, py + T * .15, T + .5, T * .75); E.drawFit(im, px - T * .04, py - T * .02, T * 1.08, T * 1.04); } else ctx.drawImage(im, px, py, T + .5, T + .5); }
        else { ctx.fillStyle = A.walls.soft || "#4e6a32"; ctx.fillRect(px, py, T + .5, T + .5); }
      }
      E.drawKit();
      for (const o of K.things) { if (!o.on || (o.p.hide && !active(o))) continue; auraOf(o); ringOf(o); }
      for (const s of K.strikes) { ctx.save(); ctx.strokeStyle = "rgba(190,40,30,.9)"; ctx.fillStyle = `rgba(190,40,30,${.12 + .1 * Math.sin(E.time * 14)})`; ctx.lineWidth = Math.max(2, T / 14); ctx.beginPath(); ctx.arc(s.x * T, s.y * T, s.r * T, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
      if (K.locked() && C.lock !== undefined) { const b = pen(), x = (b.x + b.w) * T, y = b.y * T; ctx.save(); ctx.strokeStyle = "#7a3b16"; ctx.lineWidth = T * .13; ctx.lineCap = "round"; for (const k of [.25, .75]) { ctx.beginPath(); ctx.moveTo(x, y + T * 2 * k - T * .4); ctx.lineTo(x, y + T * 2 * k + T * .4); ctx.stroke(); } ctx.restore(); tag(x, y + T * 1.1, "shut", "#b3261e"); }
    }
    function drawOver() {
      const { ctx, T, W, H } = E, G = window.GAME, z = (G.cam && G.cam.z) || 1, vx = G.cam.x - G.VW / 2 / z, vy = G.cam.y - G.VH / 2 / z, vw = G.VW / z, vh = G.VH / z;
      if (C.over) C.over(K, { vx, vy, vw, vh });
      if (K.wind) { ctx.save(); ctx.strokeStyle = "rgba(255,255,255,.65)"; ctx.lineWidth = Math.max(1.5, T / 24); const s = Math.sign(K.wind.x || 1), v = K.wind.y && !K.wind.x; for (let k = 0; k < 14; k++) { const u = ((k * .618 + E.time * .9) % 1), a = ((k * .37) % 1); const x = vx + (v ? a : s > 0 ? u : 1 - u) * vw, y = vy + (v ? (K.wind.y > 0 ? u : 1 - u) : a) * vh; ctx.beginPath(); ctx.moveTo(x, y); if (v) ctx.lineTo(x, y + T * .8); else ctx.quadraticCurveTo(x + s * T * .5, y - T * .12, x + s * T, y); ctx.stroke(); } ctx.restore(); }
      if (dark) {
        const q = .5, w = Math.max(2, Math.ceil(G.VW * q)), h = Math.max(2, Math.ceil(G.VH * q)); if (!darkCv) darkCv = document.createElement("canvas"); if (darkCv.width !== w || darkCv.height !== h) { darkCv.width = w; darkCv.height = h; }
        const d = darkCv.getContext("2d"); d.globalCompositeOperation = "source-over"; d.clearRect(0, 0, w, h); d.fillStyle = `rgba(${dark.tint || "12,14,40"},${dark.a || .8})`; d.fillRect(0, 0, w, h); d.globalCompositeOperation = "destination-out";
        const lights = [{ x: E.hero.x, y: E.hero.y, r: lv(dark.r) || 2.6 }, ...K.lights, ...K.things.filter(o => o.on && o.p.light && active(o)).map(o => ({ x: o.x, y: o.y, r: typeof o.p.light === "function" ? o.p.light(K, o) : lv(o.p.light) })).filter(l => l.r > 0)];
        for (const l of lights) { const x = (l.x * T - vx) / vw * w, y = (l.y * T - vy) / vh * h, r = l.r * T / vw * w; if (x < -r || x > w + r) continue; const g = d.createRadialGradient(x, y, r * .45, x, y, r); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)"); d.fillStyle = g; d.beginPath(); d.arc(x, y, r, 0, 7); d.fill(); }
        ctx.drawImage(darkCv, vx, vy, vw, vh);
      }
      for (const g of E.goats) if (g.st === "held" && g.look) tag(g.x * T, (g.y - .62) * T, g.look, g.look === "brr" ? "#1c5a8a" : "#4a3a7a"); else if (g.st === "led") tag(g.x * T, (g.y - .62) * T, g.tag || "ooh", "#c2185b");
      if (K.carry && K.carry.p.img) E.drawFeet(E.art(src(typeof K.carry.p.img === "string" ? K.carry.p.img : K.carry.p.img.idle)), E.hero.x * T, (E.hero.y - .82) * T, T * .6, false);
      if (E.state === "play" && (C.chip || C.lock)) {   // bottom left: what the pen waits for
        const t = C.chip ? C.chip(K) : K.locked() ? `${K.got} of ${K.need()} ${C.lock.what}` : "The pen is open"; if (t) { const f = Math.max(10, Math.min(15, T * .24)) / z; ctx.save(); ctx.font = `700 ${f}px Inter, system-ui, sans-serif`; const tw = ctx.measureText(t).width + f * 1.4, x = vx + 6 / z, y = vy + vh - f * 2.1; ctx.fillStyle = K.locked() ? "#fbf6e6" : "#f2c230"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = 2 / z; ctx.beginPath(); ctx.roundRect(x, y, tw, f * 1.8, f * .9); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#1d1b18"; ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.fillText(t, x + f * .7, y + f * .95); ctx.restore(); }
      }
    }

    // ---------- the god module the engine reads ----------
    const theGod = () => K.things.find(o => o.p.role === "god") || null;
    const GOD = {
      letters, pushPlain: "", shepFace: ["../terrain/art/pack/shep-front.png", .25, 0, .5, .5], next: C.next, stopShade: C.stopShade, eats: C.eats,
      phases: Lv => C.halves.map((h, i) => { const s = Array.isArray(h.secs) ? h.secs[Lv.n] : h.secs; return { id: h.id, label: h.label, secs: s, bar: h.bar || (i ? "#3a2450" : "#1d3b18"), pill: h.pill || (i ? "#241433" : "#0f240c"), flash: h.flash || (i ? "120,100,200" : "255,214,90") }; }),
      parse(c, x, y) { if (x === 0 && y === 0) { K.things = []; } if (pcs[c] && pcs[c].role !== "tile") K.things.push(make(c, x, y)); },
      init(e) { E = e; L = E.L; dark = null; turned = null; met = false; seen = {}; lockSaid = 0; Object.assign(K, { got: 0, carry: null, wind: null, strikes: [], timers: [], lights: [], flags: {}, extra: [], fields: {}, fl: null, stunT: 0 });
        if (K.shep) Object.assign(ASSETS.sprites.shepStand, K.shep);
        if (!GOD.base) GOD.base = Object.assign({}, E.TUNE); Object.assign(E.TUNE, GOD.base, C.tune || {}); for (const h of C.halves) if (ASSETS[h.id]) ASSETS[h.id].tint = h.tint || null; if (C.init) C.init(K); if (C.turn) C.turn(K, E.phaseId, true); },
      kindOf(t) { if (t === "sea") return K.fl && K.fl.stage === "deep" ? "water-full" : "water-partial"; if (t === "isle") return "path"; if (t === "wall" && E && K.flags.fly > E.time) return "fence"; if (t === "floor" && C.floorKind && E) return C.floorKind(K) || "floor"; if (t === "mud") return C.land.slowKind || "mud"; const p = tiles[t]; if (!p) return t; return typeof p.kind === "function" ? (E ? p.kind(K) : "path") : p.kind || "path"; },
      god: theGod, mapChanged() { K.fields = {}; },
      pushFloorOK: i => ["floor", "mud"].includes(E.grid[i]) && !K.things.some(o => (o.p.role === "item" || o.p.role === "spot") && E.idx(o.x, o.y) === i),
      pushMaybeOpen: i => !!tiles[E.grid[i]],
      shrineTakes: () => !K.locked(),
      phaseEnd(id) { const last = C.halves[1].id; if (id === last || C.noScene) return false; turned = { t: 0, first: !seen.turn }; seen.turn = 1; if (turned.first) E.speak("turn", theGod()); return true; },
      scene: () => !!turned, stepScene(dt) { turned.t += dt; if (turned.t > (turned.first ? 2.4 : 1.1)) { turned = null; E.nextPhase(); } }, focus: () => turned ? theGod() : null, barNow: () => turned ? C.halves[1].label : "",
      phaseStart(id) { K.fields = {}; if (id === C.halves[0].id) E.speak("again", theGod()); if (C.turn) C.turn(K, id, false); settle(); const g = theGod(); if (g) g.act = 1.6; },
      calm: () => !!(C.calm && C.calm(K)),
      onFright(g) { if (C.fright) C.fright(K, g); },
      step(dt) {
        for (const o of K.things.slice()) { if (o.dead) continue; const r = o.p.role;
          if (r === "item") item(o, dt); else if (r === "spot") { if (active(o)) spot(o, dt); } else if (active(o)) { if (r === "god") { o.act = Math.max(0, o.act - dt); if (!(o.p.brain && o.p.brain(K, o, dt) === true)) { const bx = o.x; if (o.p.speed === 0) o.mv = false; else { if (!o.home) o.home = E.homeAround(o, lv(o.p.range) || 6); E.stroll(o, lv(o.p.speed) || .6, dt, o.home); if (Math.abs(o.x - bx) > .001) o.face = Math.sign(o.x - bx); o.mv = true; } } } else mob(o, dt); }
          if (r !== "spot" && r !== "item" && K.carry && E.dist(o, E.hero) < 1.5) accept(o);
          if (active(o)) aura(o, dt); }
        for (const t of K.timers) t.t -= dt; const due = K.timers.filter(t => t.t <= 0); if (due.length) { K.timers = K.timers.filter(t => t.t > 0); due.forEach(t => t.fn(K)); }
        for (const s of K.strikes) s.t -= dt; const now = K.strikes.filter(s => s.t <= 0); if (now.length) { K.strikes = K.strikes.filter(s => s.t > 0); for (const s of now) { E.shake = .2; E.puff(s.x, s.y, 8, 1.4); if (s.word) E.popBig(s.x, s.y, s.word); for (const g of E.goats) if (out(g) && E.dist(g, s) < s.r) hit(g, s.does, s); if (s.fn) s.fn(K, s); } }
        if (K.wind) { const w = K.wind; w.secs -= dt; const cover = K.things.filter(o => o.p.shelter), safe = q => cover.some(o => E.dist(o, q) < o.p.shelter); for (const g of E.goats) if (out(g) && g.st !== "fainted" && !safe(g)) { E.goatMove(g, (w.x || 0) * dt, (w.y || 0) * dt); } if (!safe(E.hero)) { E.hero.vx += (w.x || 0) * dt * 2; E.hero.vy += (w.y || 0) * dt * 2; } if (w.secs <= 0) K.wind = null; }
        if (dark && dark.fear) for (const g of E.goats) if (free(g) && g.st !== "follow" && E.dist(g, E.hero) > (lv(dark.r) || 2.6)) g.fear = Math.min(70, g.fear + dark.fear * dt);
        if (K.stunT > 0) { E.hero.vx = E.hero.vy = 0; if ((K.stunT -= dt) <= 0) { E.TUNE.accel = (C.tune && C.tune.accel) || GOD.base.accel; if (K.shep) Object.assign(ASSETS.sprites.shepStand, K.shep); } }
        if (K.fl) { const f = K.fl; f.t += dt; const st = f.t < f.rise ? "rise" : f.t < f.rise + (f.deep ? lv(f.hold) : 0) ? "deep" : f.t < f.rise + (f.deep ? lv(f.hold) : lv(f.hold)) + f.fall ? "fall" : "dry";
          if (st !== f.stage) { f.stage = st; K.fields = {}; if (st === "deep") { for (const o of [E.hero, ...E.goats.filter(out)]) for (const [a, b] of [[0, 0], ...N4]) { const i = E.idx(o.x + a, o.y + b); if (E.grid[i] === "sea") E.grid[i] = "isle"; } if (f.full) f.full(K); } if (st === "fall" && f.ebb) f.ebb(K); if (st === "dry") K.dry(); } }
        if (K.flags.flew) { const h = E.hero; if (K.flags.fly > E.time) { h.x = Math.max(1.3, Math.min(E.W - 1.3, h.x)); h.y = Math.max(1.3, Math.min(E.H - 1.3, h.y)); } else { K.flags.flew = 0; if (E.tileAt(h.x, h.y) === "wall") { const q = E.nearestOpen(h); if (q) { h.x = q.x; h.y = q.y; } } } }
        if (C.step) C.step(K, dt);
        settle();
        if (K.locked() && E.flock.length && E.time - lockSaid > 6) { const b = pen(), t = E.tileAt(E.hero.x, E.hero.y); if (t === "shrine" || E.hero.x < b.x + b.w + 1.6 && E.hero.y > b.y - .5 && E.hero.y < b.y + b.h + .5) { lockSaid = E.time; const s = (C.lock && C.lock.shut) || "The pen is shut for now."; say(s); E.pop(E.hero.x, E.hero.y, C.lock ? `${K.got} of ${K.need()} ${C.lock.what}` : "shut"); E.speak("shut", null); } }
        if (E.flock.length && E.hero.x > E.W - 9) E.speak("far", E.flock[0]);
      },
      goat(g, dt, tile) {
        if (g.st === "taken") return true;
        if (g.st === "held") { g.hold -= dt; if (g.look === "brr" || g.look === "zzz") for (const o of [E.hero]) if (E.dist(o, g) < .6 && !g.hard) g.hold -= dt * 2.5; if (g.hold <= 0) { g.st = "idle"; g.look = null; const f = g.then; g.then = null; if (f) f(K, g); } return true; }
        if (g.st === "led") { g.ledT -= dt; if (g.ledT <= 0 || !g.to || g.to.on === false) { g.st = "idle"; g.grace = 1; const f = g.then; g.then = null; if (f) f(K, g); return true; } if (!g.stubborn && E.dist(g, E.hero) < .55 && g.ledT < 90) { g.ledT -= dt * 3; } g.lx = g.x; if (E.dist(g, g.to) > .7) { const p = E.downhill(g, K.field(g.to), g.to), dx = p.x - g.x, dy = p.y - g.y, d = Math.hypot(dx, dy); if (d > .02) { const mv = Math.min(d, 2.4 * dt * E.groundPace(g)); E.goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .03) g.face = Math.sign(dx); } g.mv = true; } else { g.mv = false; const o = g.to; if (o.p && o.p.does && !o.p.ring && hit(g, o.p.does, o)) o.act = .8; } return true; }
        if (K.locked() && (g.st === "follow" || g.st === "idle") && (tile === "pen" || (E.hero.x < pen().x + pen().w && g.x < pen().x + pen().w + .3 && g.st === "follow"))) { const q = gatePos(); g.x = Math.max(g.x, q.x); if (E.goatBlocks(E.tileAt(g.x, g.y))) g.y = q.y; g.mv = false; return true; }
        return !!(C.mind && C.mind(K, g, dt, tile));
      },
      meet() { const s = C.stop; if (!s || met) return null; for (const o of K.all(s.at)) if (o.on && active(o) && E.dist(E.hero, o) < (s.range || 3.4) && (s.through || E.canHear(E.hero, o))) { met = true; return { first: "foe", at: o, rule: "rule" }; } return null; },
      goatArt(g, key) { if (C.goatArt) { const r = C.goatArt(K, g, key); if (r) return r; } if (g.st === "held") return g.look === "zzz" ? "goatFaint" : g.look === "brr" ? "goatScared" : "goatIdle"; if (g.st === "led" && key !== "faint") return g.mv ? "goatWalk" : "goatIdle"; if (g.st === "taken") return "goatScared"; return null; },
      drawTiles, drawOver,
      drawables() { const l = []; for (const o of K.things) { if (o.dead || !o.on || K.carry === o || (o.p.hide && !active(o))) continue; l.push({ y: o.p.move === "fly" && !o.landed ? 98 : o.p.flat ? -1 : o.y + .02, d: () => drawOne(o) }); } if (C.drawables) l.push(...C.drawables(K)); return l; },
      open: Object.assign({ at: (id, gs) => id === "sniff" ? gs[0] : id === "hello" ? theGod() : null, food: () => { const g = theGod() || E.goats[E.goats.length - 1]; return { x: g.x + .75, y: g.y + .2 }; }, scent: "rgba(200,120,40,.6)",
        drawFood(f, t) { const { ctx, T } = E, x = f.x * T, y = f.y * T, w = T * .42, c = (C.food && C.food.color) || "#c0392b"; ctx.save(); ctx.lineWidth = Math.max(1, T / 30); ctx.strokeStyle = "#0b0805"; ctx.fillStyle = "#b9853f"; ctx.beginPath(); ctx.ellipse(x, y + T * .08, w * .62, T * .1, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = c; for (const [a, b] of [[-.13, 0], [.13, 0], [0, -.14]]) { ctx.beginPath(); ctx.arc(x + a * T, y + b * T, T * .12, 0, 7); ctx.fill(); ctx.stroke(); } ctx.globalAlpha = .5 + .5 * Math.sin(t * 6); ctx.fillStyle = "#fffbe6"; ctx.beginPath(); ctx.arc(x + w * .3, y - T * .25, T * .04, 0, 7); ctx.fill(); ctx.restore(); } }, C.open || {}),
      afterOpen() { for (const g of E.goats) g.mv = false; },
      endCard: ({ saved, all, timeUp }) => ({ img: saved ? "../terrain/art/pack/pen.png" : ASSETS.sprites.goatFaint.frames[0], text: all ? (C.end || "Everyone is home.") : timeUp ? "The clock ran out." : "Just a count." }),
      sound(kind, A, n) { const v = { low: [130, "sine", .22, .2], horn: [220, "sawtooth", .07, .22], bell: [880, "sine", .12, .4], chirp: [1400, "triangle", .07, .08], growl: [82, "sawtooth", .1, .18], drum: [120, "sine", .28, .15], reed: [440, "square", .04, .16] }[kind]; if (!v) return false; try { const t = A.currentTime, o = A.createOscillator(), g = A.createGain(); o.connect(g); g.connect(A.destination); o.type = v[1]; o.frequency.setValueAtTime(v[0] * [1, 1.12, .94, 1.25][n % 4], t); if (kind === "drum" || kind === "growl") o.frequency.exponentialRampToValueAtTime(v[0] * .6, t + v[3]); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v[2], t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + v[3]); o.start(t); o.stop(t + v[3] + .02); return true; } catch (_) { return false; } },
      // for the autoplayer (tools/packs/sim.mjs): where to go next, before the goats
      todo() { if (C.todo) { const t = C.todo(K); if (t) return t; } if (K.carry) { const s = K.all(K.carry.p.to).filter(o => !(o.p.once && o.used)); return s.length ? s : null; } if (K.locked()) { const l = K.things.filter(o => (o.p.need && o.on && o.p.role === "item") || (o.p.visit && !o.used && active(o))); return l.length ? l : null; } return null; },
      peek: () => ({ got: K.got, need: K.need(), locked: K.locked(), carry: K.carry && K.carry.p.name, things: K.things.map(o => [o.c, +o.x.toFixed(1), +o.y.toFixed(1), o.on]), dark: !!dark, states: E ? E.goats.map(g => g.st) : [] }), K
    };
    return GOD;
  }
  return { god };
})();
