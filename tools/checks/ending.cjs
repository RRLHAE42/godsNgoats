// The ending: back to the pen, the count, then "Keep going" opens the card. node tools/checks/ending.cjs
const H = require('./headless.cjs');
(async () => {
  let bad = 0; const ok = (n, v) => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', n); };
  for (const [lv, far, winter] of [[0, false, false], [2, true, true]]) {
    const g = H.load({ touch: true, dpr: 1, w: 640, h: 300, store: { gngPad: 'arrows-left' } }); await g.ready(); g.frames(3); await g.ready(); const G = g.GAME; G.go(lv); G.skip(); g.frames(3);
    if (winter) { G.per.scene = null; for (let i = 0; i < 4000 && G.season !== 'winter'; i++) { if (G.stop) G.tap(); G.goats.forEach(o => { if (o.st === 'lured') o.st = 'idle'; }); g.frames(1); } g.frames(200); }
    const P = G.penBox; G.goats.forEach((o, i) => { o.st = 'saved'; o.won = true; o.slot = i; o.spot = { x: P.x + .45 + (i % 3) * .55, y: P.y + .6 + ((i / 3) | 0) * .4 }; o.x = P.x + 1; o.y = P.y + 1; }); G.flock.length = 0; if (far) { G.hero.x = 30.5; G.hero.y = 1.5; }
    for (let i = 0; i < 90 && G.state === 'play'; i++) g.frames(1); ok(`map ${lv}: the last goat home starts the ending`, G.state === 'end' && g.GNG.ending);
    let early = false, n = 0; while (!G.ending.ready && n++ < 1200) { g.GNG.tap(); g.key('keydown', 'Enter'); g.touch('pointerdown', 300, 150); g.frames(1); early = early || G.state !== 'end'; } ok('taps and keys do nothing until Keep going shows', !early && G.ending.ready);
    ok('the view is on the pen and the shepherd is outside it', Math.abs(G.cam.y / G.T - (P.y + 1)) < .1 && G.hero.x > P.x + P.w + 1); g.frames(30); if (winter) g.shot('/tmp/ending-winter.png'); g.GNG.tap(); g.frames(2);
    ok('Keep going opens the card', G.state === 'won' && /^(Six of six|Ten of ten) goats\.$/.test(g.els.ovTitle.textContent) && /^Good job!/.test(g.els.ovText.textContent)); G.go(lv); g.frames(3); ok('a new round starts clean', G.state === 'open' && !G.ending); ok('no errors, no missing pictures', !g.errors.length && !g.missing.length);
  }
  console.log(bad ? bad + ' failed' : 'the ending holds'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
