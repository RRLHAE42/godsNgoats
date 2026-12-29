// Dec 29, Kelly: "When you jump a fence, there should be a notification that says goats can't jump fences." node tools/checks/fences.cjs [map 0-2]
const H = require('./headless.cjs');
(async () => {
  let bad = 0; const lv = +process.argv[2] || 0, ok = (n, v) => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', n); };
  const g = H.load({ touch: false, w: 900, h: 500, dpr: 1 }); await g.ready(); g.frames(3); await g.ready(); const G = g.GAME; let said = 0, last = null;
  const run = async (secs, each) => { for (let i = 0; i < secs * 60; i++) { if (i % 30 === 0) await new Promise(r => setImmediate(r)); if (each) each(); g.frames(1); const l = G.line; if (l && l.id === 'fence' && last !== 'fence') { said++; if (l.full !== "Goats can't jump fences.") bad++; } last = l && l.id; } };
  g.win.LEVELS[lv].summer = 1e4; const fresh = async () => { G.go(lv); G.skip(); G.goats.forEach(o => { o.sniffs = false; }); G.treats.sniff && (G.treats.sniff.done = true); for (let i = 0; i < 60 && G.doomed.g.st !== 'dead'; i++) { await run(.5); if (G.myth) G.tapMyth(); } await run(14); G.poms.length = 0; said = 0; };   // no pomegranate line in the way (there is one just past this fence)
  const F = []; for (let y = 0; y < G.H; y++) for (let x = 0; x < G.W; x++) if (G.grid[y * G.W + x] === 'fence') F.push([x, y]);
  const pen = F.find(f => f[0] < 5), out = F.find(f => f[0] > 5), press = async (k, s) => { g.key('keydown', k); await run(s); g.key('keyup', k); await run(.4); };
  const at = (x, y) => { G.hero.x = x; G.hero.y = y; G.hero.vx = G.hero.vy = 0; };
  await fresh(); at(pen[0] + 1.5, pen[1] + .5); await run(.2); ok('nothing before a hop', said === 0); await press('ArrowLeft', .9); ok('hopping the pen fence says it', said === 1 && G.hero.x < pen[0]);
  await run(6); await press('ArrowRight', 1); ok('not again on the next hop', said === 1);
  await fresh(); at(out[0] - .6, out[1] + .5); await press('ArrowRight', 1); ok('hopping the other fence says it', said === 1 && G.hero.x > out[0] + 1); await run(9);
  const o = G.goats.find(o => o.st === 'idle'); at(out[0] - .6, out[1] + .5); o.won = true; o.st = 'follow'; o.x = out[0] - 1.2; o.y = out[1] + .5; o.fear = 0; G.flock.push(o); await run(.3); g.key('keydown', 'ArrowRight'); await run(2.2); g.key('keyup', 'ArrowRight'); await run(1);
  await run(1); ok('a goat left behind at the fence says it again', said === 2 && o.st === 'idle' && o.x < out[0] + 1); await run(5); ok('and only once', said === 2);
  await fresh(); ok('a new round starts over', said === 0); at(pen[0] + 1.5, pen[1] + .5); await press('ArrowLeft', .9); ok('and says it on its first hop', said === 1);
  ok('no errors, no missing pictures', !g.errors.length && !g.missing.length); console.log(bad ? bad + ' failed' : 'the fence line holds'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
