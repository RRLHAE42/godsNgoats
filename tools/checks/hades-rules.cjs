// Hades' final level: checks each of Kelly's rules with the game's own code. node tools/checks/hades-rules.cjs
const { load } = require('./headless.cjs');
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => {
  const g = load({ level: 'hades-final', dpr: 1 }); await g.ready(); await new Promise(r => setTimeout(r, 300));
  const G = g.GAME, W = () => G.W, run = s => { for (let i = 0; i < s * 60; i++) G.step(1 / 60); }, frames = s => g.frames(Math.round(s * 60));
  // 1. the dark start, and Hades' power lights every torch
  G.go(0); ok(G.state === 'open' && G.dark === 1 && G.litCount === 0, `opening starts dark (dark ${G.dark}), torches lit ${G.litCount} of ${G.torchCount}`);
  let sawPower = false; while (G.state === 'open') { frames(.25); if (G.openBeat === 'power') sawPower = true; if (G.openBeat === 'sad') break; }
  ok(sawPower && G.dark === 0 && G.litCount === G.torchCount && G.torchCount === 4, `after his power pose: dark ${G.dark.toFixed(2)}, torches lit ${G.litCount} of ${G.torchCount}`);
  while (G.state === 'open') frames(.5);
  ok(G.state === 'play' && G.dark === 0, 'the opening ends by itself and play starts lit');
  window = g.win; g.win.levelPaused = true;   // from here the checks drive step() themselves
  // 2. walk past Cerberus: the shepherd can stand on his square
  const c = G.cerb; G.hero.x = c.x - 1.5; G.hero.y = c.y; G.hero.vx = G.hero.vy = 0; G.GNG = null;
  g.GNG.setStick(1, 0); run(1.2); g.GNG.releaseStick(); ok(G.hero.x > c.x - .2 || Math.abs(G.hero.x - G.cerb.x) < 1.2, `the shepherd walks through Cerberus' square (hero x ${G.hero.x.toFixed(2)}, dog was at ${c.x.toFixed(2)})`);
  // 3. Cerberus picks goats up one at a time and walks them away from the pen
  G.start(false); g.win.levelPaused = true; const pen = G.penBox, d0 = Math.abs(G.cerb.x - pen.x); let times = [], last = 0;
  G.hero.x = 41.5; G.hero.y = 2.5;
  for (let i = 0; i < 60 * 40; i++) { G.step(1 / 60); if (G.herd.length > last) { times.push(i / 60); last = G.herd.length; } }
  const gaps = times.slice(1).map((t, i) => t - times[i]);
  ok(times.length >= 3 && gaps.every(x => x >= .79), `he took ${times.length} goats one at a time (times ${times.map(t => t.toFixed(1)).join(' ')})`);
  run(15); ok(Math.abs(G.cerb.x - pen.x) > d0 + 1 && Math.abs(G.cerb.x - 25.5) < 8, `he walked his herd away from the pen, staying in the middle (from ${d0.toFixed(0)} to ${Math.abs(G.cerb.x - pen.x).toFixed(0)} squares from it, at x ${G.cerb.x.toFixed(1)})`);
  ok(!G.goats.some(o => o.st === 'dead'), 'he eats nobody');
  // 4. the honey cake from Hades' palace: eat, fall asleep (3 pictures), goats back to you, wake up (4 pictures), sit happy
  const cake = G.cake; ok(cake && cake.x < 10, `the honey cake waits in Hades' house (${cake && cake.x},${cake && cake.y})`);
  G.hero.x = cake.x; G.hero.y = cake.y; run(.1); ok(G.cakeHeld, 'walking over it picks it up');
  const held = G.herd.length; G.hero.x = G.cerb.x + .3; G.hero.y = G.cerb.y; run(.05);
  ok(G.cerb.eatT > 0 && G.herd.length === 0 && G.goats.filter(o => o.st === 'homing' || o.st === 'follow').length === held, `walk into him with it: he eats (${G.cerb.mode}), and his ${held} goats come back`);
  ok(G.goats.filter(o => o.st === 'homing').every(o => o.won), 'the goats he gives back are won (no carrot needed)');
  const seen = new Set(); let t = 0; while (t < 80 && !G.cerb.happy) { G.step(1 / 60); if (!G.scene) t += 1 / 60; const C = G.cerb; seen.add(C.eatT > 0 ? 'eat' : C.sleepT > 0 ? 'sleep' + (C.slept < .7 ? 1 : C.slept < 1.4 ? 2 : 3) : C.wakeT >= 0 ? 'wake' + (C.wakeT < .8 ? 1 : C.wakeT < 1.8 ? 2 : C.wakeT < 2.7 ? 3 : 4) : C.mode); }
  ok(['eat', 'sleep1', 'sleep2', 'sleep3', 'wake1', 'wake2', 'wake3'].every(k => seen.has(k)) && G.cerb.happy, `the nap in order: ${[...seen].join(' > ')}`);
  ok(Math.abs(t - (1.6 + 30 + 2.7)) < .3, `eat 1.6 s, sleep 30 s, wake 2.7 s (took ${t.toFixed(1)} s)`);
  const goatsLoose = G.goats.filter(o => o.st === 'idle'); goatsLoose.forEach(o => { o.x = G.cerb.x - 1; o.y = G.cerb.y; }); run(5);
  ok(G.herd.length === 0, `RULES.CERBERUS_WAKES_HAPPY: awake and happy, he leaves goats alone (${goatsLoose.length} goats stood by him for 5 s)`);
  // the other way: he herds again and a new cake waits in the palace
  G.start(false); g.win.levelPaused = true; G.rules.CERBERUS_WAKES_HAPPY = false; G.feed(); run(1.6 + 30 + 2.8);
  ok(!G.cerb.happy && G.cake && G.cake.x < 10 && G.cerb.mode !== 'happy', `CERBERUS_WAKES_HAPPY false: he herds again (${G.cerb.mode}) and a new cake waits at ${G.cake && G.cake.x},${G.cake && G.cake.y}`);
  G.rules.CERBERUS_WAKES_HAPPY = true;
  // 5. growl, bark, scatter: walk into his ring without the cake, with goats
  G.start(false); g.win.levelPaused = true; const two = G.goats.slice(0, 2); two.forEach(o => { o.won = true; o.st = 'follow'; G.flock.push(o); o.x = G.cerb.x + 2.2; o.y = G.cerb.y; }); G.hero.x = G.cerb.x + 1.2; G.hero.y = G.cerb.y; run(.05);
  ok(G.cerb.mode === 'growl', 'without the cake he growls first'); run(1.2); ok(two.some(o => o.st === 'scatter' || o.st === 'herded' || o.st === 'idle'), `then barks: your goats scatter (${two.map(o => o.st).join(', ')})`);
  // 6. Persephone's circle: bones to the rust goat inside it, back outside; blooms; Hades alone, heartbreak and teal smoke
  G.start(false); g.win.levelPaused = true; G.hero.x = 41.5; G.hero.y = 2.5;
  let tf = 0; while (G.phase !== 'together' && tf < 60) { G.step(1 / 60); tf += 1 / 60; }
  ok(G.phase === 'together' && G.per && Math.abs(tf - 35 - 3.94) < .3, `alone 35 s, then the scene, then together (at ${tf.toFixed(1)} s)`);
  const P = G.per, goat = G.goats.find(o => o.st !== 'saved'); goat.st = 'fainted'; goat.t = 99; goat.x = P.x + 1; goat.y = P.y; run(.05);
  ok(goat.fur, 'a goat inside her circle is the rust goat'); goat.x = P.x + 6; goat.y = 3.5; run(.05); ok(!goat.fur, 'outside it, teal bones again');
  g.win.levelPaused = false; frames(1); g.win.levelPaused = true; const nb = G.blooming; ok(nb > 10, `squares in bloom round her: ${nb}`);
  let puffT = 0, tealHeart = false; while (G.phase === 'together' && puffT < 40) { G.step(1 / 60); puffT += 1 / 60; if (G.scene && G.scene.k === 'leave' && G.hades.gone && G.puffs.some(p => p.teal)) tealHeart = true; }
  while (G.scene) { G.step(1 / 60); if (G.scene && G.hades.gone && G.puffs.some(p => p.teal)) tealHeart = true; }
  ok(tealHeart && G.phase === 'alone' && !G.per, 'she leaves; his heart breaks and he goes in teal smoke; he is alone again');
  g.win.levelPaused = false; frames(2); g.win.levelPaused = true; ok(G.blooming === 0 && G.fur() === 0, `nothing in bloom without her (${G.blooming}), every goat bones (${G.fur()})`);
  // 7. a shrine poofs the goats with you to the pen
  G.start(false); g.win.levelPaused = true; const s = G.grid.findIndex(v => v === 'shrine'), sx = s % W() + .5, sy = ((s / W()) | 0) + .5, three = G.goats.filter(o => o.st === 'idle').slice(0, 2);
  three.forEach(o => { o.won = true; o.st = 'follow'; G.flock.push(o); o.x = sx + 1.4; o.y = sy + 1; }); G.hero.x = sx + 1.2; G.hero.y = sy; g.GNG.setStick(-1, 0); run(.6); g.GNG.releaseStick();
  ok(three.every(o => o.st === 'saved'), `the shrine sent ${three.filter(o => o.st === 'saved').length} goats to the pen`);
  // 8. the lose screen: the clock runs out
  G.start(false); g.win.levelPaused = true; G.clock = .5; run(1); g.win.levelPaused = false; frames(8); const e = G.ending; ok(G.state === 'end' && e && !e.all, 'the clock runs out: the short ending (back to the pen, "Better luck next time.")');
  let k = 0; while (G.state === 'end' && k++ < 400) { frames(.1); if (G.ending && G.ending.ready) G.tap(); } ok(G.state === 'lost', `then the card: ${g.els.ovTitle.textContent} / ${g.els.ovText.textContent}`);
  ok(!/Kelly|AI assumption|stand-in/i.test(g.els.ovText.textContent + g.els.ovTitle.textContent), 'no team-note words on the card');
  console.log('errors', g.errors.length);
})().catch(e => { console.error('ERR', e); process.exit(1); });
