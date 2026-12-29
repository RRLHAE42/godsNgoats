// Before anyone moves: is every Persephone map sound? node tools/checks/treats-static.cjs
const { load } = require('./headless.cjs'); const g = load({}), G = g.GAME; let bad = 0; const no = (m, t) => { bad++; console.log('FAIL', m, t); };
// a bump on a fresh copy of the map: does the wall move?
const g2 = load({}), tries = (li, i, x, y, f) => { const Q = g2.GAME; Q.go(li); Q.skip(); Q.hero.x = f % Q.W + .5; Q.hero.y = (f / Q.W | 0) + .5; return Q.push.tryBump(i, x, y) === 'moved'; };
g.win.LEVELS.forEach((L, li) => { G.go(li); G.skip(); const W = G.W, H = G.H, gr = G.grid, D = [1, -1, W, -W], ti = o => (o.y | 0) * W + (o.x | 0), name = L.difficulty, near = i => G.poms.some(p => i === p.i || D.includes(i - p.i));
  if (new Set(L.map.map(r => r.length)).size > 1) no(name, 'uneven rows');
  const fill = (from, ok) => { const s = new Set(from), q = [...from]; while (q.length) { const c = q.pop(); for (const d of D) if (!s.has(c + d) && ok(c + d)) { s.add(c + d); q.push(c + d); } } return s; };
  const hero = fill([ti(G.hero)], i => !G.heroBlocks(gr[i])), pen = gr.map((k, i) => k === 'pen' ? i : -1).filter(i => i >= 0), homes = gr.map((k, i) => k === 'pen' || k === 'shrine' ? i : -1).filter(i => i >= 0);
  const toPen = fill(pen, i => !G.goatBlocks(gr[i]) && gr[i] !== 'shrine' && !near(i)), toHome = fill(homes, i => !G.goatBlocks(gr[i]) && !near(i));
  for (const o of G.goats) { const i = ti(o); if (!hero.has(i)) no(name, `goat ${o.x},${o.y} out of the shepherd's reach`); if (!toHome.has(i)) no(name, `goat ${o.x},${o.y} has no safe way home`); if (!toPen.has(i)) no(name, `goat ${o.x},${o.y} can't reach the pen without a shrine`); }
  if (!G.penToHer()) no(name, 'no way from the pen to Persephone past the shrines and pomegranates');
  for (const [i] of G.treats.items) if (!hero.has(i)) no(name, 'open treat out of reach');
  let n = 0; for (const [i, v] of G.treats.hidden) { if (!G.push.has(i)) no(name, 'nothing movable at ' + i % W + ',' + (i / W | 0)); const ways = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([x, y]) => { const f = i - x - y * W; if (!hero.has(f)) return false; const h = G.hero, was = { x: h.x, y: h.y }, P = G.push; h.x = f % W + .5; h.y = (f / W | 0) + .5; const r = tries(li, i, x, y, f); Object.assign(h, was); return r; }); if (!ways.length) no(name, `${v} at ${i % W},${i / W | 0} can't be uncovered`); n += /treat/.test(v) ? +(v.slice(5) || 1) : 0; }
  for (const i of G.push.list()) if (!G.treats.hidden.has(i)) no(name, 'a movable wall hides nothing');
  const open = G.treats.items.size, sh = homes.length - pen.length; if (sh % 4) no(name, 'a shrine is not 2 x 2'); if (open + n < G.goats.length) no(name, 'fewer treats than goats');
  console.log(name, `${G.goats.length} goats, ${open} treats in the open + ${n} hidden, ${G.treats.hidden.size} movable walls, ${sh / 4} shrines, ${G.poms.length} pomegranates, clock ${L.time}`); });
console.log(bad ? bad + ' problems' : 'all sound'); process.exit(bad ? 1 : 0);
