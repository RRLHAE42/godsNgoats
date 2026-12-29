// Hades' final level: checks each of Kelly's rules with the game's own code. node tools/checks/hades-rules.cjs
const { load } = require('./headless.cjs');
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => {
  const g = load({ level: 'hades-final', dpr: 1 }); await g.ready(); await new Promise(r => setTimeout(r, 300));
  const G = g.GAME, W = () => G.W, run = s => { for (let i = 0; i < s * 60; i++) G.step(1 / 60); }, runPlay = s => { let t = 0, k = 0; while (t < s && k++ < 1e5) { G.step(1 / 60); if (!G.scene) t += 1 / 60; } }, frames = s => g.frames(Math.round(s * 60));
  // 1. the dark start, and Hades' power lights every torch
  G.go(0); ok(G.state === 'open' && G.dark === 1 && G.litCount === 0, `opening starts dark (dark ${G.dark}), torches lit ${G.litCount} of ${G.torchCount} (4 wall torches, 2 flame columns, the fireplace)`);
  let sawPower = false; while (G.state === 'open') { frames(.25); if (G.openBeat === 'power') sawPower = true; if (G.openBeat === 'sad') break; }
  ok(sawPower && G.dark === 0 && G.litCount === G.torchCount && G.torchCount === 7, `after his power pose: dark ${G.dark.toFixed(2)}, torches lit ${G.litCount} of ${G.torchCount} (4 wall torches, 2 flame columns, the fireplace)`);
  while (G.state === 'open') frames(.5);
  ok(G.state === 'play' && G.dark === 0, 'the opening ends by itself and play starts lit');
  window = g.win; g.win.levelPaused = true;   // from here the checks drive step() themselves
  // 2. walk past Cerberus: the shepherd can stand on his square
  const c = G.cerb; G.hero.x = c.x - 1.5; G.hero.y = c.y; G.hero.vx = G.hero.vy = 0; G.GNG = null;
  g.GNG.setStick(1, 0); run(1.2); g.GNG.releaseStick(); ok(G.hero.x > c.x - .2 || Math.abs(G.hero.x - G.cerb.x) < 1.2, `the shepherd walks through Cerberus' square (hero x ${G.hero.x.toFixed(2)}, dog was at ${c.x.toFixed(2)})`);
  // 3. Cerberus chases loose goats one at a time into his pen (the map's dogPen) and guards its open side; goats inside stay
  G.start(false); g.win.levelPaused = true; const P = G.dogPen; let times = [], last = 0;
  ok(P && P.sq.x === 25 && P.sq.y === 1 && P.sq.w === 4 && P.sq.h === 3 && P.open === 'left' && P.house.x === 27 && P.guard.x === 25 && P.guard.y === 2, `his pen is set 4's: squares 25,1 to 28,3, doghouse 27,1, he sits at 25,2, open side left`);
  ok(Math.abs(G.cerb.x - 25.5) < .01 && Math.abs(G.cerb.y - 2.5) < .01, `on Easy he starts in the pen's opening itself (${G.cerb.x},${G.cerb.y})`);
  G.hero.x = 41.5; G.hero.y = 2.5;
  for (let i = 0; i < 60 * 60; i++) { G.step(1 / 60); const n = G.goats.filter(o => o.st === 'kept').length; if (n > last) { times.push(i / 60); last = n; } }
  const gaps = times.slice(1).map((t, i) => t - times[i]), kept = G.goats.filter(o => o.st === 'kept');
  ok(times.length >= 3 && gaps.every(x => x >= .55), `he chased ${times.length} goats into his pen, one at a time (times ${times.map(t => t.toFixed(1)).join(' ')})`);
  ok(kept.length && kept.every(o => P.inside(o)), `every goat he has stands inside his pen (${kept.map(o => o.x.toFixed(1) + ',' + o.y.toFixed(1)).join(' ')})`);
  ok(!G.goats.some(o => o.st === 'dead'), 'he eats nobody');
  const k0 = kept.map(o => [o.x, o.y]); G.hero.x = kept[0].x; G.hero.y = kept[0].y; run(3); G.hero.x = 41.5; G.hero.y = 2.5; run(8);
  ok(G.goats.filter(o => o.st === 'kept').length >= kept.length && kept.every(o => P.inside(o) && o.st === 'kept'), `while he's awake goats inside stay (you walked into the pen: ${kept.filter(o => o.st === 'kept').length} still his)`);
  ok(G.seen.includes('mine'), 'walking up to one: "Grrr. Mine."');
  // 4. the honey cake in the corner of Hades' house: he eats it, sleeps across the opening, and goats walk out past him
  const cake = G.cake; ok(cake && cake.sx === 1 && cake.sy === 5, `the honey cake is in the corner (${cake && cake.sx},${cake && cake.sy})`);
  G.hero.x = cake.x; G.hero.y = cake.y; run(.1); ok(G.cakeHeld, 'walking over it picks it up');
  const held = G.goats.filter(o => o.st === 'kept'); G.hero.x = G.cerb.x - 1.2; G.hero.y = G.cerb.y; run(.05);
  ok(G.cerb.eatT > 0 && G.herd.length === 0 && held.every(o => o.st === 'idle' && o.won), `walk into him with it: he eats (${G.cerb.mode}), and his ${held.length} goats are yours again, no carrot needed`);
  run(1.7); ok(G.cerb.sleepT > 0 && Math.abs(G.cerb.x - 25.5) < .01, 'he falls asleep where he guards, across the opening');
  ok([[24, 2], [25, 2], [26, 2]].every(([x, y]) => G.goatStop(x, y)) && !G.goatStop(24, 1) && !G.goatStop(24, 3), 'asleep, his body takes his row (24 to 26, row 2) from goats; rows 1 and 3 stay open');
  // lead them out past him the way a player would: walk in along row 1 and back, down outside the pen, in along row 3, and out again
  const walkTo = (x, y, mt = 6) => { let t = 0; while (t < mt) { const dx = x - G.hero.x, dy = y - G.hero.y, m = Math.hypot(dx, dy); if (m < .15) break; g.GNG.setStick(dx / m, dy / m); G.step(1 / 60); t += 1 / 60; } g.GNG.releaseStick(); };
  G.hero.x = 22.5; G.hero.y = 1.5; run(.1);
  for (const [x, y] of [[26.6, 1.5], [22.5, 1.5], [22.5, 3.5], [28.4, 3.5], [21.5, 3.5], [21.5, 4.5], [19.5, 4.5]]) walkTo(x, y);
  run(1.2); const out = held.filter(o => !P.inside(o) && o.x < 25).length;
  ok(out === held.length, `with him asleep, every goat walks out past him (${out} of ${held.length} out, at ${held.map(o => o.st + ' ' + o.x.toFixed(1) + ',' + o.y.toFixed(1)).join(' ')})`);
  ok(held.every(o => o.st === 'follow'), `they follow you out (${G.flock.length} with you)`);
  // goats can't cross his fence (the shepherd hops it): a goat inside stays inside when you hop out over the top
  // 5. he wakes (4 pictures) and goes straight back on guard: goats still inside are trapped again, ones out are free; a new cake comes
  G.start(false); g.win.levelPaused = true; const two2 = G.goats.slice(0, 3); two2.forEach((o, i) => { o.st = 'kept'; o.x = [25.5, 26.5, 27.5][i]; o.y = 3.5; o.spot = { x: o.x, y: o.y }; });
  G.cakeHeld = true; G.hero.x = G.cerb.x - 1; G.hero.y = G.cerb.y; run(.05); const freed = two2[0]; freed.x = 20.5; freed.y = 3.5;   // one already out
  const seen = new Set(); let t = 0; while (t < 50 && (G.cerb.sleepT > 0 || G.cerb.eatT > 0 || G.cerb.wakeT >= 0 || t < 1)) { G.step(1 / 60); if (!G.scene) t += 1 / 60; const C = G.cerb; seen.add(C.eatT > 0 ? 'eat' : C.sleepT > 0 ? 'sleep' + (C.slept < .7 ? 1 : C.slept < 1.4 ? 2 : 3) : C.wakeT >= 0 ? 'wake' + (C.wakeT < .8 ? 1 : C.wakeT < 1.8 ? 2 : C.wakeT < 2.7 ? 3 : 4) : C.mode); }
  ok(['eat', 'sleep1', 'sleep2', 'sleep3', 'wake1', 'wake2', 'wake3', 'wake4'].every(k => seen.has(k)), `the nap in order: ${[...seen].join(' > ')}`);
  ok(Math.abs(t - (1.6 + 30 + 3.3)) < .3, `eat 1.6 s, sleep 30 s, wake 3.3 s (took ${t.toFixed(1)} s)`);
  ok(two2[1].st === 'kept' && two2[2].st === 'kept' && freed.st !== 'kept', `awake: the two still inside are his again (${two2[1].st}, ${two2[2].st}); the one already out is free (${freed.st})`);
  ok(!['happy'].includes(G.cerb.mode) && !G.cerb.happy, `no "wakes happy": he is back on guard (${G.cerb.mode})`);
  // always winnable: he has goats, the cake is used, so a new one comes to Hades' house after 4 s
  ok(!G.cake, 'the honey cake is used up'); runPlay(4.3); ok(G.cake && G.cake.sx === 1 && G.cake.sy === 5, `always winnable: a new honey cake waits in the corner of Hades' house after 4 s (${G.cake && G.cake.sx},${G.cake && G.cake.sy})`);
  G.start(false); g.win.levelPaused = true; G.goats.forEach((o, i) => { o.st = 'kept'; o.spot = P.spots[i % P.spots.length]; o.x = o.spot.x; o.y = o.spot.y; }); G.cake = null; run(4.5);
  ok(G.cake && G.goats.every(o => o.st === 'kept'), 'with every goat in his pen and no cake left, a new cake still comes');
  // 5b. goats can't cross his fence (its open bottom edge, row 4); the shepherd hops it. The other sides back onto the hedge.
  G.start(false); g.win.levelPaused = true; const fg = G.goats[0]; fg.st = 'follow'; fg.won = true; G.flock.push(fg); fg.x = 27.5; fg.y = 3.0; G.hero.x = 27.5; G.hero.y = 3.6; G.cakeHeld = false;
  G.dog.c.sleepT = 99; g.GNG.setStick(0, 1); run(1.0); g.GNG.releaseStick(); run(.5);
  ok(G.hero.y > 4.3 && fg.y < 4 - .15, `the shepherd hops his fence, the goat can't (hero ${G.hero.y.toFixed(1)}, goat ${fg.y.toFixed(1)})`);
  ok(G.tip === "Goats can't jump fences.", `hopping his fence shows the tip too: "${G.tip}"`);
  // 5c. growl, bark, scatter: walk into his ring without the cake, with goats
  G.start(false); g.win.levelPaused = true; const two = G.goats.slice(0, 2); two.forEach(o => { o.won = true; o.st = 'follow'; G.flock.push(o); o.x = G.cerb.x - 2.2; o.y = G.cerb.y + 1; }); G.hero.x = G.cerb.x - 1.2; G.hero.y = G.cerb.y + .6; run(.05);
  ok(G.cerb.show === 'growl', 'without the cake he growls first'); run(1.2); ok(two.some(o => o.st === 'scatter' || o.st === 'chased' || o.st === 'kept' || o.st === 'idle'), `then barks: your goats scatter (${two.map(o => o.st).join(', ')})`);
  // 5d. the shepherd's line, every round, with a skeleton goat on the screen
  for (let r = 0; r < 2; r++) { G.start(false); g.win.levelPaused = false; let saw = null; for (let i = 0; i < 120 && !saw; i++) { frames(1 / 60); const tk = G.talk; if (tk && tk.id === 'pomShep') saw = G.goats.filter(o => !o.fur && o.st !== 'saved' && G.onScreen(o)).length; }
    ok(saw > 0, `round ${r + 1}: the shepherd says "So this is where all the goats that ate pomegranates went." with ${saw} skeleton goat${saw === 1 ? '' : 's'} on screen`); }
  g.win.levelPaused = true;
  // 5e. "Goats can't jump fences." on the first hop each round; again only when a goat following you gets left behind
  G.start(false); g.win.levelPaused = true; const fx = G.grid.findIndex(v => v === 'fence'), fxx = fx % W(), fxy = (fx / W()) | 0;
  G.hero.x = fxx - .6; G.hero.y = fxy + .5; g.GNG.setStick(1, 0); run(.9); g.GNG.releaseStick(); const tip1 = G.tip, n1 = G.tipsShown;
  ok(tip1 === "Goats can't jump fences." && n1 === 1, `first hop over the fence at ${fxx},${fxy}: "${tip1}"`);
  run(3.5); G.hero.x = fxx + 1.6; G.hero.y = fxy + .5; g.GNG.setStick(-1, 0); run(1.1); g.GNG.releaseStick(); run(.2);
  ok(G.tipsShown === 1, `second hop with nobody left behind: no tip (${G.tipsShown} shown)`);
  // a goat following you gets left behind at his fence: the tip again
  G.dog.c.sleepT = 99; const lg = G.goats.find(o => o.st === 'idle'); lg.st = 'follow'; lg.won = true; G.flock.push(lg); lg.x = 26.5; lg.y = 3.2; G.hero.x = 26.5; G.hero.y = 3.6; run(3.5);
  g.GNG.setStick(0, 1); run(.6); g.GNG.releaseStick(); G.hero.x = 22.5; G.hero.y = 4.5; run(2.5);   // hop out over the bottom fence, then walk off
  ok(G.tipsShown === 2 && lg.st === 'idle', `a goat following you is left behind at a fence: the tip again (${G.tipsShown} shown, goat ${lg.st})`);
  // 6. Persephone's circle: bones to the rust goat inside it, back outside; blooms; Hades alone, heartbreak and teal smoke
  G.start(false); g.win.levelPaused = true; G.hero.x = 41.5; G.hero.y = 2.5;
  let tf = 0; while (G.phase !== 'together' && tf < 60) { G.step(1 / 60); tf += 1 / 60; }
  ok(G.phase === 'together' && G.per && Math.abs(tf - 35 - 3.94) < .3, `alone 35 s, then the scene, then together (at ${tf.toFixed(1)} s)`);
  const PP = G.per, goat = G.goats.find(o => o.st !== 'saved'); goat.st = 'fainted'; goat.t = 99; goat.x = PP.x + 1; goat.y = PP.y; run(.05);
  ok(goat.fur, 'a goat inside her circle is the rust goat'); goat.x = PP.x + 6; goat.y = 3.5; run(.05); ok(!goat.fur, 'outside it, teal bones again');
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
