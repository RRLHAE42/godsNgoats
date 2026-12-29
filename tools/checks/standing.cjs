// Dec 29: Persephone makes goats quicker. How long is the wait, and can a round be won just by standing with her? node tools/checks/standing.cjs [map 0-2]
const H = require('./headless.cjs');
(async () => {
  let bad = 0; const lv = +process.argv[2] || 0, ok = (n, v) => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', n); };
  const g = H.load({ touch: true, dpr: 1, w: 320, h: 160, store: { gngPad: 'arrows-left' } }); await g.ready(); g.frames(3); await g.ready(); const G = g.GAME; g.win.LEVELS.forEach(l => { l.first = null; });
  G.go(lv); G.skip(); g.frames(12); G.poms.length = 0; const n = G.goats.length, one = G.goats[0], S = g.win.LEVELS[lv];
  one.sniffs = false; one.won = true; one.st = 'follow'; G.flock.push(one); let t = 0, was = 0; const at = [];
  while (G.state === 'play' && t < S.time + 60) {   // one goat with him, in her circle every moment of the round
    if (Math.round(t * 60) % 30 === 0) await new Promise(r => setImmediate(r));
    if (G.stop) G.tap(); if (!G.per.gone) { G.hero.x = G.per.x; G.hero.y = G.per.y; G.hero.vx = G.hero.vy = 0; for (const f of G.flock) { f.x = G.per.x + .2; f.y = G.per.y; f.fear = 0; } }
    g.frames(1); t += 1 / 60; const made = G.goats.filter(o => o.born).length; if (made > was) { was = made; at.push(+t.toFixed(1)); }
  }
  console.log(`map ${lv}: ${n} goats to bring home, new goats at`, at.join(', '), 's; the round ended', G.state, 'after', t.toFixed(0), 's');
  ok('the first new goat comes in ' + S.persephone.every + ' s', at.length > 0 && Math.abs(at[0] - S.persephone.every) < .4);
  ok('she stops at ' + S.persephone.max, was === S.persephone.max); ok('standing with her is never enough: 1 + ' + was + ' is under ' + n, 1 + was < n);
  ok('and the round is lost', G.state === 'end' || G.state === 'lost'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
