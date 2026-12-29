// Does the player always know what's needed, and does every round end? node tools/checks/needs.cjs [map 0-2]
const H = require('./headless.cjs');
(async () => {
  let bad = 0; const lv = +process.argv[2] || 0, ok = (n, v) => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', n); };
  const W = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], cap = s => s[0].toUpperCase() + s.slice(1);
  const g = H.load({ touch: true, dpr: 1, w: 320, h: 160, store: { gngPad: 'arrows-left' } }); await g.ready(); g.frames(3); await g.ready(); const G = g.GAME; g.win.LEVELS.forEach(l => { l.first = null; });   /* the goat that always goes has its own check, first-goat.cjs */ let said = [], last = null;
  const run = async (secs, until) => { for (let i = 0; i < secs * 60; i++) { if (i % 30 === 0) await new Promise(r => setImmediate(r)); if (G.stop) G.tap(); G.goats.forEach(o => { o.fear = 0; }); g.frames(1); const l = G.line && G.line.full; if (l && l !== last) said.push(l); last = l; if (until && until()) return true; } return false; };
  const fresh = async () => { G.go(lv); G.skip(); said = []; await run(.2); G.goats.forEach(o => { o.sniffs = false; }); return G.goats.length; }, P = () => G.penBox;
  const save = (o, i) => { o.st = 'saved'; o.won = true; o.slot = i; o.spot = { x: P().x + .45 + (i % 3) * .55, y: P().y + [.7, 1.5, 1.1, 1.85][((i / 3) | 0) % 4] }; o.x = o.spot.x; o.y = o.spot.y; };
  const over = async () => { await run(20, () => G.ending && G.ending.ready); await run(.6); g.GNG.tap(); await run(.3); return [G.state, g.els.ovTitle.textContent, g.els.ovText.textContent]; };
  // short by one, everyone else home: the math, the pen, Persephone, and the end
  const S = g.win.LEVELS[lv], sum = S.summer; S.summer = 300; let n = await fresh(); G.poms.length = 0; G.goats.slice(0, n - 1).forEach(save); G.kill(G.goats[n - 1]); await run(16);
  ok('the math, with the real numbers', said.includes(`You started with ${W[n]} goats. / One is missing.`)); ok('and what fills the gap', said.includes('Take one to Persephone / to fill the gap.'));
  ok('the round does not end by itself, but it can be finished', G.state === 'play' && g.GNG.canFinish); ok('an arrow to the pen', G.guide.stage === 'fetch' && G.guide.show && G.guide.face === 'pen'); await run(12); ok('it says how to get one out', said.some(l => /stand still \/ in the pen/.test(l)));
  G.hero.x = P().x + 1; G.hero.y = P().y + 1; await run(4, () => G.flock.length); ok('a goat comes out', G.flock.length > 0); ok('then an arrow to Persephone', await run(2, () => G.guide.face === 'her'));
  const lead = () => { G.hero.x = G.per.x; G.hero.y = G.per.y; G.hero.vx = G.hero.vy = 0; for (const f of G.flock) { f.x = G.per.x + .2; f.y = G.per.y; f.out = false; } }; await run(20, () => { lead(); return G.goats.filter(o => o.st !== 'dead').length >= n; }); ok('Persephone makes up the number', G.goats.filter(o => o.st !== 'dead').length >= n); await run(14); ok('and it says so', said.includes(`That's ${W[n]} again. / Now bring them home.`));
  G.goats.filter(o => o.st !== 'dead').forEach(save); G.flock.length = 0; let r = await over(); if (r[0] === 'play') console.log(G.season, G.goats.map(o => o.st).join(), G.flock.length, G.guide, said.slice(-6)); ok('all home: ' + r.join(' | '), r[0] === 'won' && new RegExp(` of ${W[n]} goats.$`).test(r[1]) && /^(Good job|Even better)!/.test(r[2]));
  S.summer = sum;
  // a pomegranate takes the first one: the myth, and the math still comes
  n = await fresh(); const p = G.poms[0], v = G.goats[1]; v.x = p.x; v.y = p.y; v.st = 'idle'; await run(30, () => said.some(l => /^You started with/.test(l))); ok('lost to a pomegranate: the math comes after the myth', said.some(l => /Hades' queen/.test(l)) && said.some(l => /One is missing/.test(l)));
  // one still out there
  n = await fresh(); G.goats.slice(0, n - 1).forEach(save); await run(27); ok('a goat still out: a hint after a while', said.includes('One goat is still out there. / Follow the arrow.') && G.guide.show && G.guide.face === 'goat');
  // winter
  n = await fresh(); await run(60, () => G.season === 'winter'); G.goats.slice(0, n - 2).forEach(save); G.goats.slice(n - 2).forEach(o => G.kill(o)); await run(14); ok('in winter it says wait for spring', said.some(l => /Two are missing/.test(l)) && said.includes("Persephone's back in spring. Then / take one to her to fill the gaps."));
  // the clock, with one out, one eaten and one with Hades
  g.win.LEVELS[lv].time = 3; n = await fresh(); G.goats.slice(0, n - 3).forEach(save); G.kill(G.goats[n - 3]); G.goats[n - 3].by = 'siren'; G.goats[n - 2].st = 'dead'; G.goats[n - 2].run = true; r = await over(); ok('the clock: ' + r.join(' | '), r[0] === 'lost' && r[1] === `${cap(W[n - 3])} of ${W[n]} goats.` && r[2] === 'Better luck next time. The clock ran out. One is still out there. The Siren ate one. Hades has one.');
  g.win.LEVELS[lv].time = 240; n = await fresh(); G.goats.forEach(o => { G.kill(o); o.by = 'siren'; }); r = await over(); ok('no goats left: ' + r.join(' | '), r[0] === 'lost' && r[1] === `None of ${W[n]} goats.`);
  n = await fresh(); G.goats.slice(0, n - 1).forEach(save); G.kill(G.goats[n - 1]); await run(1); g.GNG.finish(); r = await over(); ok('finishing short: ' + r.join(' | '), r[0] === 'lost' && r[1] === `${cap(W[n - 1])} of ${W[n]} goats.`);
  n = await fresh(); const k = { ...G.goats[0], born: true, id: 99 }; G.goats.push(k); G.goats.forEach(save); r = await over(); ok('one more than he started with: ' + r.join(' | '), r[0] === 'won' && /^Even better!/.test(r[2]));
  ok('no errors, no missing pictures', !g.errors.length && !g.missing.length); console.log(bad ? bad + ' failed' : 'the needs hold'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
