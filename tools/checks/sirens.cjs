// Dec 29, Kelly: "one siren in easy... two sirens in medium... three sirens in hard", "different colors". node tools/checks/sirens.cjs
const H = require('./headless.cjs');
(async () => {
  let bad = 0; const ok = (n, v) => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', n); };
  const g = H.load({ touch: true, dpr: 1, w: 640, h: 300, store: { gngPad: 'arrows-left' } }); await g.ready(); g.frames(3); await g.ready(); const G = g.GAME; g.win.LEVELS.forEach(l => { l.first = null; });
  const tick = () => new Promise(r => setImmediate(r)), run = async (n, f) => { for (let i = 0; i < n; i++) { if (i % 30 === 0) await tick(); if (f && f(i)) return true; g.frames(1); } return false; };
  for (let lv = 0; lv < 3; lv++) { const S = g.win.LEVELS[lv], R = S.siren.radius, name = S.difficulty; S.summer = 1e4; S.time = 1e5;
    const fresh = async () => { G.go(lv); G.skip(); G.poms.length = 0; G.goats.forEach(o => { o.sniffs = false; }); g.frames(2); }; await fresh();
    ok(`${name}: ${G.sirens.length} siren(s), ${G.sirens.map(s => s.look.name + ' at ' + (s.x | 0) + ',' + (s.y | 0)).join('; ')}`, G.sirens.length === lv + 1 && new Set(G.sirens.map(s => s.look.name)).size === lv + 1 && G.sirens[0].look.name === 'gold');
    // twenty minutes of wandering: how near do two ever come, and how often is there a way past each with goats
    const W = G.W, HH = G.H; let near = 99, n = 0; const way = G.sirens.map(() => 0), wait = G.sirens.map(() => 0), worst = G.sirens.map(() => 0);
    const pass = s => { const okT = i => !G.goatBlocks(G.grid[i]) && Math.hypot(i % W + .5 - s.x, ((i / W) | 0) + .5 - s.y) > R + .25 && !S.poms.some(q => Math.abs(q[0] - i % W) + Math.abs(q[1] - ((i / W) | 0)) <= 1); const xs = [...s.home].map(i => i % W), a = Math.min(...xs) - 3, b = Math.min(W - 2, Math.max(...xs) + 3), q = [], seen = new Set();
      for (let y = 1; y < HH - 1; y++) if (okT(y * W + a)) { q.push(y * W + a); seen.add(y * W + a); } while (q.length) { const c = q.pop(); if (c % W === b) return true; for (const d of [1, -1, W, -W]) { const m = c + d; if (!seen.has(m) && okT(m)) { seen.add(m); q.push(m); } } } return false; };
    G.hero.x = 4.5; G.hero.y = 1.5; const st = o => Math.hypot(G.sirens[o[0]].x - G.sirens[o[1]].x, G.sirens[o[0]].y - G.sirens[o[1]].y);
    g.win.levelPaused = true; for (let i = 0; i < 1200 * 20; i++) { G.step(1 / 20); if (i % 2000 === 0) await tick(); for (let a = 0; a < lv + 1; a++) for (let b = a + 1; b < lv + 1; b++) near = Math.min(near, st([a, b])); if (i % 10 === 0) { n++; G.sirens.forEach((s, k) => { if (pass(s)) { way[k]++; wait[k] = 0; } else { wait[k] += .5; worst[k] = Math.max(worst[k], wait[k]); } }); } } g.win.levelPaused = false;
    if (lv) ok(`${name}: two rings never touch (nearest ${near.toFixed(1)} squares, a ring is ${R})`, near > 2 * R + .6);
    ok(`${name}: a way past with goats ${way.map(v => Math.round(v / n * 100) + '%').join(', ')} of the time; longest wait ${worst.join(', ')} s`, way.every(v => v / n > (lv ? .35 : .1)));
    // the stop: once, however many you meet, and spoken by the one you met
    await fresh(); let stops = 0, was = null, who = null; for (const s of [...G.sirens].reverse()) { const f = [...s.home].map(i => ({ x: i % W + .5, y: ((i / W) | 0) + .5 })).find(p => Math.hypot(p.x - s.x, p.y - s.y) < 1.2) || s; G.hero.x = f.x; G.hero.y = f.y; await run(60, () => { if (G.stop && !was) { stops++; who = G.pauseCard.siren.face[0]; } was = G.stop; if (G.stop) G.tap(); G.hero.x = f.x; G.hero.y = f.y; }); }
    const lastLook = G.sirens[lv].look; ok(`${name}: one stop, not one each, by ${who}`, stops === 1 && (lv === 0 ? /clean\/siren-idle/.test(who) : who.includes('siren-' + lastLook.name)));
    // each lures the goats in her own ring, and she eats them; pull one back and the salad line comes once
    for (let k = 0; k <= lv; k++) { await fresh(); const s = G.sirens[k], o = G.goats[0]; o.won = true; o.st = 'idle'; o.x = s.x; o.y = s.y; s.met = true; G.hero.x = 4.5; G.hero.y = 1.5; await run(90, () => o.st === 'dead'); ok(`${name}: ${s.look.name} eats a goat in her ring`, o.st === 'dead' && o.lure === s && G.sirens.every(z => z === s || !z.eatT)); }
    // the narcissus holds the one it goes off by; the others sing on
    if (lv) { await fresh(); const [a, b] = G.sirens, TR = G.treats; g.win.GAME.treats.hold ? 0 : 0; const o = G.goats[1], z = G.goats[2]; for (const q of [o, z]) { q.won = true; }
      if (TR.held) TR.held.push('narcissus'); o.st = 'follow'; G.flock.push(o); o.x = a.x + 1; o.y = a.y; G.hero.x = a.x; G.hero.y = a.y; await run(20, () => { if (G.stop) G.tap(); }); const held = G.spellOn === a, safe = o.st !== 'lured'; z.st = 'idle'; z.x = b.x; z.y = b.y; b.met = true; z.grace = 0; await run(40, () => { if (G.stop) G.tap(); G.hero.x = a.x; G.hero.y = a.y; }); ok(`${name}: the narcissus holds ${a.look.name}, and ${b.look.name} sings on`, held && safe && (z.st === 'dead' || z.st === 'lured')); }
  }
  ok('no errors, no missing pictures', !g.errors.length && !g.missing.length); console.log(bad ? bad + ' failed' : 'the sirens hold'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
