// Hades' final level, a quick look: loads the page's own scripts in Node, plays the opening, then a few seconds of play. node tools/checks/hades-smoke.cjs
const { load } = require('./headless.cjs');
(async () => {
  const g = load({ level: 'hades-final', dpr: 1 }); await g.ready(); await new Promise(r => setTimeout(r, 200));
  const G = g.GAME; console.log('missing', g.missing);
  G.go(0); console.log('state', G.state, 'dark', G.dark, 'torches', G.torchCount);
  for (let s = 0; s < 40; s++) { g.frames(30); if (s % 4 === 0) console.log('t', G.openT && G.openT.toFixed(1), G.openBeat, 'dark', G.dark.toFixed(2), 'lit', G.litCount, 'line', G.line && G.line.full); if (G.state !== 'open') break; }
  console.log('state', G.state, 'goats', G.goats.length, 'cerb', G.cerb.x, G.cerb.y, 'cake', G.cake && [G.cake.x, G.cake.y]);
  g.frames(600); console.log('after 10s', G.state, 'herd', G.herd.length, 'phaseT', G.phaseT.toFixed(1), 'clock', G.clock.toFixed(1), 'errors', g.errors.length);
  g.shot('/home/user/hades-final-chk/smoke.png');
})().catch(e => { console.error('ERR', e); process.exit(1); });
