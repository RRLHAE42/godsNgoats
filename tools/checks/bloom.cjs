// The bloom follows Persephone, and a pomegranate speaks when you walk over it. node tools/checks/bloom.cjs [map 0-2]
const H = require('./headless.cjs');
(async () => {
  let bad = 0; const ok = (n, v) => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', n); }, lv = +process.argv[2] || 0;
  const g = H.load({ touch: true, dpr: 1, w: 320, h: 160, store: { gngPad: 'arrows-left' } }); await g.ready(); g.frames(3); await g.ready(); const G = g.GAME; g.win.LEVELS.forEach(l => { l.first = null; });   /* the goat that always goes has its own check, first-goat.cjs */ G.go(lv); G.skip(); g.frames(3);
  const hold = async n => { await new Promise(r => setImmediate(r)); for (let i = 0; i < n; i++) { if (G.stop) G.tap(); G.goats.forEach(o => { if (o.st !== 'saved') { o.st = 'idle'; o.fear = 0; } }); G.hero.vx = G.hero.vy = 0; g.frames(1); } };
  const far = () => Math.max(0, ...G.blooming.map(i => Math.hypot(i % G.W + .5 - G.per.x, ((i / G.W) | 0) + .5 - G.per.y))), seen = new Set; let most = 0, dist = 0;
  const [px, py] = G.poms.map(p => [p.x, p.y])[0], home = [G.hero.x, G.hero.y], at = (x, y) => { G.hero.x = x; G.hero.y = y; }, says = () => G.line && G.line.id === 'pom';
  for (let i = 0; i < 40; i++) { await hold(15); G.blooming.forEach(k => seen.add(k)); most = Math.max(most, G.blooming.length); dist = Math.max(dist, far()); }
  ok('only squares near her bloom', most > 8 && most < 45 && dist < 4); ok('the patch moves: squares go plain again behind her', seen.size > most * 1.3);
  at(px, py); await hold(10); ok('a pomegranate speaks at once', says()); at(...home); await hold(540); at(px, py); await hold(10); ok('not again within 20 seconds', !says()); at(...home); await hold(900); at(px, py); await hold(10); ok('again after 20', says()); at(...home);
  for (let i = 0; i < 3000 && G.season !== 'winter'; i++) await hold(1); await hold(260); ok('nothing blooms in winter', G.blooming.length === 0); await hold(1050); at(px, py); await hold(10); ok('it speaks in winter too, with her gone', G.season === 'winter' && G.per.gone && says()); at(...home);
  for (let i = 0; i < 3000 && G.season !== 'summer'; i++) await hold(1); let all = 0; for (let i = 0; i < 60; i++) { await hold(5); all = Math.max(all, G.blooming.length); } ok('everything blooms when she comes back', all > 150); await hold(900); ok('then it is the patch again', G.blooming.length < 45);
  ok('no errors, no missing pictures', !g.errors.length && !g.missing.length); console.log(bad ? bad + ' failed' : 'the bloom holds'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
