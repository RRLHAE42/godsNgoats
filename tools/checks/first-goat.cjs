// Dec 29, Kelly: "one goat is guaranteed to eat a pomegranate so that you see it run off." Whatever you do, on every map, in every round. node tools/checks/first-goat.cjs
const H = require('./headless.cjs');
(async () => {
  let bad = 0; const ok = (n, v) => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', n); };
  const far = (G, seed) => { let s = seed; const W = G.W; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  // the way that runs fastest to the right: right, down, right, down, right along the bottom path
  const ways = { 'stands still': () => [], 'runs away to the right': G => { const x = G.hero.x, y = G.hero.y; return x < 6.4 ? ['ArrowRight'] : y < 3.4 ? ['ArrowDown'] : x < 8.4 ? ['ArrowRight'] : y < 5.4 && x < 9 ? ['ArrowDown'] : ['ArrowRight']; },
    'runs to the goat': G => { const x = G.hero.x, y = G.hero.y; return x < 6.4 ? ['ArrowRight'] : y < 3.4 && x < 8 ? ['ArrowDown'] : x < 8.4 ? ['ArrowRight'] : ['ArrowUp']; },
    'hides in the pen': () => ['ArrowLeft'], 'goes down': () => ['ArrowDown'], 'anything at all': (G, r, f, o) => { if (f % 12 === 0) o.k = [['ArrowLeft'], ['ArrowRight'], ['ArrowUp'], ['ArrowDown'], []][(r() * 5) | 0]; return o.k || []; } };
  for (const [w, h, touch] of [[667, 375, true], [1280, 720, false]]) {
    const g = H.load({ touch, w, h, dpr: 1, store: touch ? { gngPad: 'arrows-left' } : {} }); await g.ready(); g.frames(3); await g.ready(); const G = g.GAME; let round = 0, lost = 0; if (process.argv[2] && +process.argv[2] !== w) continue;
    for (let lv = 0; lv < 3; lv++) for (const [name, way] of Object.entries(ways)) {
      G.go(lv); if (round % 4 === 3) { while (G.state === 'open') g.frames(1); } else G.skip(); g.frames(1); round++; const d = G.doomed.g, n = G.goats.length, rnd = far(G, 77 + round), o = {}; let held = [], seen = true, t = 0, myth = false, math = false, bones = false, waited = 0, ate = 0; const shift = !/any/.test(name);
      if (shift) g.key('keydown', 'Shift');
      while (t < 40 && !(d.st === 'dead' && math)) {
        const f = Math.round(t * 60), want = way(G, rnd, f, o); for (const k of held) if (!want.includes(k)) g.key('keyup', k); for (const k of want) if (!held.includes(k)) g.key('keydown', k); held = want;
        if (f % 30 === 0) await new Promise(r => setImmediate(r));
        g.frames(1); t += 1 / 60; if (G.myth) myth = true; if (d.st === 'bones') { bones = true; if (!ate) ate = t; } if (G.line && /^You started with/.test(G.line.full)) math = G.line.full;
        const sx = (d.x * G.T - G.cam.x) * G.cam.z + G.VW / 2, up = d.y < G.H; if (up && d.st !== 'dead' && (sx < G.T * .3 || sx > G.VW - G.T * .3)) { seen = false; o.off = [t.toFixed(2), d.x.toFixed(1), G.hero.x.toFixed(1)]; }
      }
      for (const k of held) g.key('keyup', k); g.key('keyup', 'Shift');
      const now = g.win.GNG_LOST || 0, first = round === 1;
      ok(`${w} wide, map ${lv}, round ${round}, ${name}: ate at ${ate.toFixed(1)} s, ran off in sight, ${myth ? 'with the myth, ' : ''}Hades has ${now}; "${math}"`, bones && d.st === 'dead' && seen && myth === first && now === lost + 1 && G.shortBy() === 1 && !!math && G.goats.length === n);
      if (o.off) console.log('     off screen at', o.off.join(' ')); lost = now;
    }
    ok('no errors, no missing pictures', !g.errors.length && !g.missing.length);
  }
  console.log(bad ? bad + ' failed' : 'the first goat always goes to Hades, in sight'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
