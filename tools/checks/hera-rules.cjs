// Hera's palace: checks each of Kelly's rules with the game's own code. node tools/checks/hera-rules.cjs [0|1|2]
const { load } = require('./headless.cjs');
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => {
  const g = load({ level: 'hera-palace', dpr: 1 }); await g.ready(); await new Promise(r => setTimeout(r, 300));
  const G = g.GAME, run = s => { for (let i = 0; i < Math.round(s * 60); i++) G.step(1 / 60); }, frames = s => g.frames(Math.round(s * 60)), snap = () => G.goats.map(o => o.st + (o.x | 0) + ',' + (o.y | 0)).join(' ');
  const fresh = lv => { G.go(lv); G.skip(); g.win.levelPaused = true; };
  const xy = i => [i % G.W + .5, ((i / G.W) | 0) + .5], put = (o, x, y) => { o.x = x; o.y = y; o.vx = o.vy = 0; }, free = (x, y) => !G.goatBlocks(G.grid[(y | 0) * G.W + (x | 0)]) && !G.apples.has((y | 0) * G.W + (x | 0));
  const inBag = (o, x, y) => { o.won = true; o.st = 'follow'; if (!G.flock.includes(o)) G.flock.push(o); put(o, x, y); };
  const far = () => put(G.hero, G.W - 2.5, 3.5), parkOthers = keep => G.goats.forEach(o => { if (!keep.includes(o) && o.st !== 'saved') { o.st = 'idle'; put(o, G.penBox.x - 3.5, 3.5); } });
  for (const lv of process.argv[2] ? [+process.argv[2]] : [0, 1, 2]) {
    const name = ['Easy', 'Medium', 'Hard'][lv], N = m => name + ': ' + m;
    // the opening, watched and skipped, leaves the same level
    G.go(lv); const ids = new Set(); let rageSeen = 0; while (G.state === 'open') { frames(.25); ids.add(G.openBeat); rageSeen = Math.max(rageSeen, G.flame); } g.win.levelPaused = true; const watched = snap(); fresh(lv); const skipped = snap();
    ok(G.state === 'play' && ids.has('rage') && rageSeen > .9, N(`the opening shows the rage (flames up to ${rageSeen.toFixed(2)}) and ends by itself`));
    ok(watched === skipped, N('skipping it leaves the same goats, statues and vases as watching it')); if (watched !== skipped) console.log('  ', watched, '\n  ', skipped);
    ok(G.goats.some(o => o.st === 'statue') && [...G.vases.values()].some(v => v.broken), N(`${G.goats.filter(o => o.st === 'statue').length} statues and ${[...G.vases.values()].filter(v => v.broken).length} smashed vases of ${G.vases.size} to start with`));
    // walks past monsters; goats don't get to
    const bi = (G.bird.y | 0) * G.W + (G.bird.x | 0); ok(!G.heroBlocks(G.grid[(G.hera.y | 0) * G.W + (G.hera.x | 0)]), N('the shepherd can stand where Hera stands'));
    // Kelly's order: goats in her house, mad, power-up one scares them, they break the vases, power-up two turns them all to gold
    const inHouse = o => o.x <= G.palaceEnd + 1, idle = () => G.goats.filter(k => k.st === 'idle'), out = o => put(o, G.penBox.x - 3.5, 3.5), quietBird = () => { G.bird.next = 999; };
    const spotsIn = [...Array(G.W * G.H).keys()].filter(i => i % G.W < G.palaceEnd - 1 && G.grid[i] === 'floor' && free(...xy(i)));
    const seat = (list) => list.forEach((o, n) => { o.won = true; put(o, ...xy(spotsIn[Math.floor((n + .5) * spotsIn.length / list.length)])); });
    quietBird(); G.goats.forEach(k => { if (k.st === 'statue') { k.st = 'idle'; k.won = true; } }); let some = idle().slice(0, 4); parkOthers(some); some.forEach(out); far(); run(30); ok(G.mood.k === 'calm' && G.mad === 0, N('no goats in her house for 30 s: she stays calm (nothing goes off by itself)'));
    seat(some); far(); run(1); ok(G.mood.k === 'calm' && G.mad > 0, N('goats in her house: she starts to get mad'));
    const seq = [], v0 = [...G.vases.values()].filter(v => v.broken).length; let v1 = v0, goldAtGild = -1, tS = 0; while (tS < 40) { G.step(1 / 60); tS += 1 / 60; const k = G.mood.k; if (seq[seq.length - 1] !== k) { seq.push(k); if (k === 'gild') { v1 = [...G.vases.values()].filter(v => v.broken).length; goldAtGild = some.filter(o => o.st === 'statue').length; } if (k === 'calm' && seq.length > 1) break; } }
    ok(seq.join(' > ') === 'calm > warn > rage > gild > calm', N(`the order: ${seq.join(' > ')} (${tS.toFixed(1)} s)`)); ok(v1 > v0 && goldAtGild === 0, N(`they broke ${v1 - v0} vases first, and nobody was gold until she powered up again`));
    ok(some.filter(o => inHouse(o)).every(o => o.st === 'statue'), N(`then every goat in her house turned to gold (${some.map(o => o.st + (inHouse(o) ? '' : ' outside')).join(', ')})`)); run(2.5); ok(G.flame === 0, N('she calms down and the flames settle'));
    const s0 = some.find(o => o.st === 'statue'), sx = s0.x, sy = s0.y; run(5); ok(s0.x === sx && s0.y === sy && s0.st === 'statue', N('a statue never moves'));
    // out in time, on a shrine, or out before the gold gets there: safe
    fresh(lv); quietBird(); let a = idle()[0]; parkOthers([a]); seat([a]); far(); while (G.mood.k !== 'warn') run(.1); out(a); run(.2); ok(G.mood.k === 'calm' && a.st === 'idle', N('get the goats out while she fumes and there is no rage'));
    fresh(lv); quietBird(); const two2 = idle().slice(0, 2); parkOthers(two2); if (two2.length < 2) { const k = G.goats.find(o => o.st === 'statue'); k.st = 'idle'; two2.push(k); } seat(two2); far(); while (G.mood.k !== 'gild') run(.1); out(two2[1]); two2[1].st = 'idle'; run(4); ok(two2[0].st === 'statue' && two2[1].st === 'idle', N('a goat that is out before she powers up again stays a goat'));
    // the peacock's goat breaks a vase in between: she's mad at once
    fresh(lv); quietBird(); const b = idle()[0]; parkOthers([b]); const vi = [...G.vases].find(([i, v]) => !v.broken && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => free(xy(i)[0] + dx, xy(i)[1] + dy)))[0], side = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dy]) => free(xy(vi)[0] + dx, xy(vi)[1] + dy));
    put(b, xy(vi)[0] + side[0], xy(vi)[1] + side[1]); far(); G.bolt(b); run(1.2); ok(G.vases.get(vi).broken && b.st !== 'statue' && G.mood.k === 'warn', N(`a goat scared any other time breaks a vase: she is mad at once, and it isn't gold yet (${b.st}, ${G.mood.k})`));
    // spring, jug, splash; one jug one goat; the spring renews
    fresh(lv); const st = G.goats.filter(k => k.st === 'statue'), two = st.length > 1 ? st : [...st, G.goats.find(k => k.st === 'idle')]; two.forEach(k => { if (k.st !== 'statue') { G.toGold(k); } }); G.bird.next = 999;
    const fill = () => { const s = G.springSide[0] ?? [...G.springSide][0]; put(G.hero, ...xy(s)); run(.1); return G.water; }; ok(!G.water && fill(), N('the spring fills the jug'));
    put(two[1], two[0].x, two[0].y); put(G.hero, two[0].x + .5, two[0].y); run(.05); const cured = two.filter(k => k.st !== 'statue').length; ok(cured === 1 && !G.water, N('one jug turns one statue back')); run(G.WATER.CURE + .2); const c = two.find(k => k.st !== 'statue'); ok(c.st === 'follow' && c.won, N(`the goat you splashed follows you, no carrot needed (${c.st})`)); ok(fill(), N('the spring fills it again')); 
    // eats an apple: gold
    fresh(lv); const ap = [...G.apples.keys()].find(i => i % G.W > G.palaceEnd + 2), e = G.goats.find(k => k.st === 'idle'), e2 = G.goats.find(k => k.st === 'idle' && k !== e); parkOthers([e]); G.bird.next = 999; const [ax, ay] = xy(ap), n0 = G.apples.size; far(); e.won = true; put(e, ax, ay); run(.1); const h0 = Math.hypot(G.hera.x - ax, G.hera.y - ay);
    ok(G.mood.k === 'apple' && G.apples.size === n0 - 1 && e.st === 'dazed' && h0 < 2.5, N(`a goat eats an apple: she turns up beside it, mad (${h0.toFixed(1)} squares away)`)); run(2.6); ok(e.st === 'statue' && (!e2 || e2.st === 'idle') && G.mood.k === 'calm', N('and turns that one goat to gold, nobody else'));
    // the peacock
    fresh(lv); const near = G.goats.filter(k => k.st === 'idle').slice(0, 2); parkOthers(near); const B = G.bird, spots = []; for (let i = 0; i < G.W * G.H; i++) { const [x, y] = xy(i), d = Math.hypot(x - B.x, y - B.y); if (d <= G.BIRD.REACH && free(x, y)) spots.push([d, x, y]); } spots.sort((p, q) => p[0] - q[0]);
    if (near.length === 2) { put(near[0], spots[0][1], spots[0][2]); put(near[1], spots[spots.length - 1][1], spots[spots.length - 1][2]); } else put(near[0], spots[0][1], spots[0][2]); put(G.hero, Math.min(G.palaceEnd + .5, B.x + 6), 3.5); B.next = .05; run(.2); ok(B.warn > 0, N('the peacock puffs up before he screams')); run(G.BIRD.WARN + .1); ok(near[0].st === 'bolt' || near[0].st === 'dazed', N(`his scream scares the nearest goat (${near.map(k => k.st).join(', ')})`)); if (near[1]) ok(near[1].st === 'idle', N('and only that one'));
    ok(B.next > G.BIRD.EVERY - 3, N(`and he waits about ${G.BIRD.EVERY} s for the next`));
    // a moving wall: a goat smashes it, and it shows what it hid
    fresh(lv); const m = G.goats.find(k => k.st === 'idle'); parkOthers([m]); G.bird.next = 999; const wi = [...G.push.at.keys ? G.push.at.keys() : G.push.at].find(i => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => free(xy(i)[0] + dx, xy(i)[1] + dy))), wd = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dy]) => free(xy(wi)[0] + dx, xy(wi)[1] + dy)), it0 = [...G.treats.items.keys()].length, hid = G.treats.hidden.has(wi); put(m, xy(wi)[0] + wd[0], xy(wi)[1] + wd[1]); far();
    G.bolt(m, { target: { i: wi, path: [wi] } }); run(3); ok(!G.push.at.has(wi) && G.rubble.has(wi) && m.st === 'idle', N(`a scared goat smashes a moving wall and is fine (${m.st})`)); ok(!hid || [...G.treats.items.keys()].length > it0, N(`and the carrots under it show (${it0} to ${[...G.treats.items.keys()].length})`));
    // the shrine, the fence line, the lose card
    fresh(lv); const s = G.grid.findIndex(v => v === 'shrine'); if (s >= 0) { const [x0, y0] = xy(s), d = [[-1, 0], [0, -1], [1, 0], [0, 1]].find(([dx, dy]) => free(x0 + dx, y0 + dy)), t3 = G.goats.filter(k => k.st === 'idle').slice(0, 1); parkOthers(t3); t3.forEach(k => inBag(k, x0 + d[0], y0 + d[1])); put(G.hero, x0, y0); run(.5); ok(t3.every(k => k.st === 'saved'), N('stepping on a shrine sends the goats with you home')); }
    fresh(lv); const f = G.grid.findIndex((v, i) => v === 'fence' && !(i % G.W >= G.penBox.x)); ok(f >= 0 && G.goatBlocks('fence') && !G.heroBlocks('fence'), N('you can hop the railing and goats can\'t')); if (f >= 0) { put(G.hero, ...xy(f)); G.popups.length = 0; run(.2); ok(JSON.stringify(G.popups).includes("Goats can't jump fences"), N('"Goats can\'t jump fences" shows when you hop it')); }
    fresh(lv); G.clock = .5; run(1); g.win.levelPaused = false; let k = 0; while (G.state === 'end' && k++ < 400) { frames(.1); if (G.ending && G.ending.ready) G.tap(); } ok(G.state === 'lost', N(`the lose card: ${g.els.ovTitle.textContent} / ${g.els.ovText.textContent}`));
    fresh(lv); const pen = G.penBox; G.goats.forEach((k, n) => inBag(k, pen.x + .3 + (n % 3) * .6, pen.y + .4 + (n % 2) * .9)); put(G.hero, pen.x + 1, pen.y + 1); run(3); g.win.levelPaused = false; k = 0; while (G.state === 'end' && k++ < 400) { frames(.1); if (G.ending && G.ending.ready) G.tap(); } ok(G.state === 'won', N(`the win card: ${g.els.ovTitle.textContent} / ${g.els.ovText.textContent}`));
  }
  process.exit();
})();
