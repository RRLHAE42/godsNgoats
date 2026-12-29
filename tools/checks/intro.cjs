// The intro's rule: only "Skip intro" gets past it. node tools/checks/intro.cjs
const H = require('./headless.cjs');
(async () => {
  let bad = 0; const ok = (n, v) => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', n); };
  const open = async (touch, wait) => { const g = H.load(touch ? { touch, dpr: 1, w: 640, h: 300, store: { gngPad: 'arrows-left' } } : { touch, w: 900, h: 500, dpr: 1 }); await g.ready(); g.frames(3); await g.ready(); g.GAME.go(0); g.frames(wait); return g; };
  const at = g => g.GAME.skipBtn, mid = b => [b.x + b.w / 2, b.y + b.h / 2];
  let g = await open(true, 90), G = g.GAME, [bx, by] = mid(at(g)), t0;
  t0 = G.openT; for (const [x, y] of [[300, 150], [20, 280], [600, 280], [bx - 120, by], [bx, by + 60]]) { g.touch('pointerdown', x, y); g.frames(2); g.touch('pointerup', x, y); g.frames(2); }
  ok('taps anywhere else do nothing', G.state === 'open' && G.openT > t0);
  for (let i = 0; i < 4; i++) { g.GNG.tap(); g.GNG.setStick(1, 0); g.frames(3); } g.GNG.releaseStick(); ok('GNG.tap and the joystick do nothing', G.state === 'open' && g.GNG.intro);
  g.touch('pointerdown', bx, by); g.frames(2); g.touch('pointerup', 300, 150); g.frames(2); ok('sliding off the button does nothing', G.state === 'open');
  g.touch('pointerdown', 300, 150); g.touch('pointerup', bx, by); g.frames(2); ok('sliding onto it does nothing', G.state === 'open');
  g.touch('pointerdown', bx, by); g.frames(4); ok('not until the finger comes up', G.state === 'open'); g.touch('pointerup', bx, by); g.frames(2); ok('the button skips', G.state === 'play');
  g = await open(true, 14); G = g.GAME; g.touch('pointerdown', bx, by); g.touch('pointerup', bx, by); g.frames(2); ok('a second tap right after Play does not', G.state === 'open');
  g.GNG.skipIntro(); g.frames(1); ok('GNG.skipIntro skips', G.state === 'play');
  g = await open(false, 90); G = g.GAME; for (const k of [' ', 'Escape', 'ArrowRight', 'a', 'r', '1', 'f', 'Shift']) { g.key('keydown', k); g.frames(70); g.key('keyup', k); }
  ok('no other key does anything, even held', G.state === 'open'); g.key('keydown', 'Enter'); g.frames(6); g.key('keyup', 'Enter'); g.frames(60); ok('a short press of Enter does nothing', G.state === 'open');
  g.key('keydown', 'Enter'); g.frames(55); g.key('keyup', 'Enter'); ok('holding Enter skips', G.state === 'play');
  g = await open(false, 1); G = g.GAME; const seen = {}, calm = { up: true, view: 0, view2: true, snow: 0, first: 0 }; let out = false;   // Dec 29: the bloom, the faint, and no goat out before the bang
  while (G.state === 'open') { const b = G.openBeat, s = seen[b] = seen[b] || { bloom: [], f: 0, up: 0 }; s.bloom.push(G.blooming.length); s.f = Math.max(s.f, G.goats.filter(o => o.st === 'fainted').length); s.up = G.goats.filter(o => o.st === 'penned').length; if (b === 'winter') { const f = G.goats.filter(o => o.st === 'fainted').length, inView = G.goats.every(o => Math.abs(o.x * G.T - G.cam.x) * G.cam.z < G.VW / 2 && Math.abs(o.y * G.T - G.cam.y) * G.cam.z < G.VH / 2); if (G.season === 'summer') { calm.up = calm.up && !f; calm.view = inView ? calm.view + 1 : 0; } else { calm.snow++; if (f && !calm.first) calm.first = calm.snow; calm.view2 = calm.view2 && inView; } }
    if (!['bang', 'home'].includes(b) && G.goats.some(o => o.x > G.penBox.x + G.penBox.w + .4)) out = true; g.frames(2); }
  const last = a => a[a.length - 1]; ok('no goat is out before they break out', !out); 
  ok('only a patch near her blooms as she walks, and everything when she comes back', [...seen.god.bloom, ...seen.grow.bloom].every(n => n < 45) && last(seen.god.bloom) > 10 && Math.max(...seen.spring.bloom) > 150 && last(seen.smell.bloom) < 45); ok('every goat faints when winter comes, and is up again in time', seen.winter.f === 6 && seen.pen.f === 0 && last(seen.winter.bloom) === 0);
  ok('the goats stand in view before winter, winter comes in view, and only then do they faint', calm.up && calm.view > 20 && calm.view2 && calm.first > 20 && calm.first < 45);
  g = await open(false, 60); G = g.GAME; while (G.season !== 'winter') g.frames(5); G.skip(); g.frames(3);
  ok('skipping in the middle of winter starts a clean summer game', G.season === 'summer' && !G.per.gone && !G.per.scene && G.goats.length === 6 && G.goats.every(o => o.st === 'idle') && G.poms.length === 2 && !g.els.body);
  ok('no errors, no missing pictures', !g.errors.length && !g.missing.length); console.log(bad ? bad + ' failed' : 'the intro holds'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
