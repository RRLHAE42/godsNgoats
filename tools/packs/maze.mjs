// Makes one long, thin version 2 maze (7 rows) from a god's recipe. Every god has its own recipe and seed, so no two share a map.
// recipe: { style, seed, w: [e,m,h], goats, shrines, x, fence, push, mud, place: { LETTER: { n, at: [from, to], lane, dead, apart } },
//   tiles: { LETTER: { n, run, on: "path" | "wall", block: true } }, rivers: { ch, n, ford, fords, at }, lines }
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const lv = (v, n, d) => v == null ? d : Array.isArray(v) ? v[Math.min(n, v.length - 1)] : v;
export function reach(G, sx, sy, pass) { const H = G.length, W = G[0].length, seen = new Set([sy * W + sx]), q = [[sx, sy]]; while (q.length) { const [x, y] = q.pop(); for (const [a, b] of N4) { const X = x + a, Y = y + b, i = Y * W + X; if (X >= 0 && Y >= 0 && X < W && Y < H && !seen.has(i) && pass(G[Y][X], X, Y)) { seen.add(i); q.push([X, Y]); } } } return seen; }

export function maze(R, n) {
  for (let t = 0; t < 1500; t++) { const m = attempt(R, n, rng(R.seed * 977 + n * 131 + t * 7919)); if (m) return m; }
  throw new Error("no maze for seed " + R.seed + " level " + n);
}
function attempt(R, n, r) {
  const W = R.base && R.base[n] ? R.base[n][0].length : lv(R.w, n, [46, 64, 80][n]), H = 7, ri = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = a => a[Math.floor(r() * a.length)];
  const G = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => y === 0 || y === H - 1 || x === 0 || x === W - 1 ? "#" : "."));
  const set = (x, y, c) => { if (x > 0 && y > 0 && x < W - 1 && y < H - 1) G[y][x] = c; };
  const base = R.base && R.base[n];   // a map from the pack's Figma file: only this god's extra pieces are set down on it
  if (base) { G.length = 0; base.forEach(row => G.push([...row])); }
  const s = base ? "" : R.style || "lanes", X0 = 7;
  const bars = (y, lo, hi, gap = 1) => { let x = 6; while (x < W - 1) { const L = ri(lo, hi); for (let k = 0; k < L; k++) set(x + k, y, "#"); x += L + gap; } };
  if (s === "lanes") { bars(2, 5, 9); bars(4, 5, 9); for (let x = X0 + 4; x < W - 3; x += ri(7, 11)) set(x, pick([1, 3, 5]), "#"); }
  else if (s === "grove") { bars(2, 2, 4); bars(4, 2, 4); for (let x = X0 + 3; x < W - 3; x += ri(5, 8)) set(x, pick([1, 3, 5]), "#"); }
  else if (s === "switch") { let up = r() < .5; bars(2, 4, 7); bars(4, 4, 7); for (let x = X0 + 4; x < W - 4; x += ri(7, 10)) { for (let y = 1; y < 6; y++) set(x, y, "#"); set(x, up ? 1 : 5, "."); if (r() < .4) set(x, 3, "."); up = !up; } }
  else if (s === "courts") { bars(2, 3, 6); bars(4, 3, 6); for (let x = X0 + 5; x < W - 5; x += ri(9, 12)) { for (let y = 1; y < 6; y++) set(x, y, "#"); const d = pick([[1, 3], [3, 5], [1, 5]]); d.forEach(y => set(x, y, ".")); } }
  else if (s === "rings") { bars(2, 90, 90); bars(4, 90, 90); for (let x = 6; x < W - 3;) { const L = ri(7, 10); set(x, 2, "."); set(x, 4, "."); const e = Math.min(W - 2, x + L); set(e, 2, "."); set(e, 4, "."); const mid = (x + e) >> 1; set(mid, 3, "#"); if (r() < .5) set(mid, pick([1, 5]), "#"); x = e + 1; if (x < W - 3) { set(x, 1, r() < .5 ? "#" : "."); set(x, 5, r() < .5 ? "#" : "."); x++; } } }
  else if (s === "spine") { bars(2, 90, 90); bars(4, 90, 90); for (let x = 7; x < W - 1; x += ri(3, 5)) set(x, 2, "."); for (let x = 8; x < W - 1; x += ri(3, 5)) set(x, 4, "."); for (let x = X0 + 2; x < W - 2; x += ri(4, 7)) { set(x, 1, "#"); set(x + ri(1, 2), 5, "#"); } }
  else if (s === "zigzag") { let y = 1, x = 6; for (let yy = 1; yy < 6; yy++) for (let xx = 6; xx < W - 1; xx++) set(xx, yy, "#"); let ly = 3; const carve = (a, b, c) => { for (let k = Math.min(a, b); k <= Math.max(a, b); k++) set(k, c, "."); }; while (x < W - 2) { const L = ri(4, 7), e = Math.min(W - 2, x + L); carve(x, e, ly); const ny = pick([1, 3, 5].filter(v => v !== ly)); for (let k = Math.min(ly, ny); k <= Math.max(ly, ny); k++) set(e, k, "."); if (r() < .75) { const o = [1, 3, 5].filter(v => v !== ly && v !== ny)[0]; carve(Math.max(6, e - ri(3, 6)), Math.min(W - 2, e + ri(2, 5)), o); set(e, o, "."); for (let k = Math.min(o, ny); k <= Math.max(o, ny); k++) set(e, k, "."); } x = e; ly = ny; } }
  else if (s === "mirror") { bars(2, 4, 7); bars(4, 4, 7); for (let x = 6; x < W; x++) G[4][x] = G[2][x] === "." && x < W - 1 ? "." : "#"; for (let x = X0 + 4; x < W - 3; x += ri(6, 9)) { set(x, 1, "#"); set(x, 5, "#"); } }
  else if (s === "steps") { bars(2, 90, 90); bars(4, 90, 90); let k = 0; for (let x = 8; x < W - 2; x += ri(4, 6)) { const y = [2, 4, 4, 2][k++ % 4]; set(x, y, "."); if (r() < .5) set(x + 2, 6 - y, "."); if (k % 2) set(x + 1, y === 2 ? 1 : 5, "#"); if (k % 3 === 0) set(x + 1, 3, "#"); } }
  // the pen, its gate and the start, the same place every time
  if (!base) {
  ["####....", "#PP.@..", "#PP....", "######"].forEach((row, i) => [...row].forEach((c, x) => { if (!(i === 0 && x > 3)) G[i + 1][x] = c; })); for (let x = 0; x < 4; x++) G[5][x] = "#"; for (let x = 4; x < 7; x++) { G[1][x] = "."; } G[3][6] = "."; G[4][6] = "."; G[5][6] = "."; G[2][6] = "."; if (G[2][7] !== "." && G[3][7] !== ".") G[3][7] = ".";
  }
  // rivers: whole columns of water with fords
  const wet = new Set();
  if (R.rivers) { const q = R.rivers, k = lv(q.n, n, 3); for (let i = 0; i < k; i++) { const x = Math.round(W * (q.from || .2) + (i + .5) * (W * (q.to || .92) - W * (q.from || .2)) / k) + ri(-1, 1), wide = lv(q.wide, n, 1); const rows = [1, 3, 5].sort(() => r() - .5).slice(0, lv(q.fords, n, 1)); for (let j = 0; j < wide; j++) { for (let y = 1; y < 6; y++) { G[y][x + j] = rows.includes(y) ? q.ford || "." : q.ch; wet.add(y * W + x + j); } } for (const y of [1, 3, 5]) { if (rows.includes(y)) { if (G[y][x - 1] === "#") G[y][x - 1] = "."; if (G[y][x + wide] === "#") G[y][x + wide] = "."; } } for (const X of [x - 1, x + wide]) for (const y of q.open ? [1, 2, 3, 4, 5] : [2, 4]) { G[y][X] = q.open || r() < .75 ? "." : "#"; if (q.open) wet.add(y * W + X); } } }
  // no 2 x 2 open squares (outside the pen's gate)
  const open = c => c !== "#" && c !== "P";
  if (!base) for (let y = 1; y < H - 2; y++) for (let x = 7; x < W - 2; x++) if (open(G[y][x]) && open(G[y][x + 1]) && open(G[y + 1][x]) && open(G[y + 1][x + 1])) { const c = [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]].filter(([a, b]) => !wet.has(b * W + a) && b % 2 === 0); if (c.length) { const [a, b] = pick(c); G[b][a] = "#"; } }
  const sol = R.solids || "", pass = c => !sol.includes(c) && c !== "#" && c !== "X" && c !== "F" && c !== "I" && !(R.deep || "").includes(c) && !(R.rivers && c === R.rivers.ch && R.rivers.shut !== false) && !((R.tiles || {})[c] || {}).block;
  const all = () => { let c = 0; for (const row of G) for (const v of row) if (pass(v)) c++; return c; };
  // join what is cut off
  for (let g = 0; g < 60; g++) { const seen = reach(G, 4, 2, pass); if (seen.size >= all()) break; const c = []; for (let y = 1; y < 6; y++) for (let x = 5; x < W - 1; x++) if (G[y][x] === "#") { let a = 0, b = 0; for (const [i, j] of N4) { const k = (y + j) * W + x + i; if (seen.has(k)) a = 1; else if (pass(G[y + j][x + i])) b = 1; } if (a && b) c.push([x, y]); } if (!c.length) { let done = 0; for (let y = 1; y < 6; y++) for (let x = 6; x < W - 1; x++) if (pass(G[y][x]) && !seen.has(y * W + x)) { G[y][x] = "#"; done = 1; } if (!done) break; continue; } const [x, y] = pick(c); G[y][x] = "."; }
  if (reach(G, 4, 2, pass).size < all()) return null;
  if (R.edit) R.edit(G, n, { r, ri, pick, W, H, set });
  const free = (x, y) => G[y][x] === "." && x > 7 && !wet.has(y * W + x);
  const still = (cells, c) => { const old = cells.map(([x, y]) => G[y][x]), was = all(); cells.forEach(([x, y]) => G[y][x] = c); const ok = reach(G, 4, 2, pass).size === was - (pass(c) ? 0 : cells.length); if (!ok) cells.forEach(([x, y], i) => G[y][x] = old[i]); return ok; };
  const cells = (f, a = 0, b = 1) => { const o = []; for (let y = 1; y < 6; y++) for (let x = Math.max(8, Math.floor(W * a)); x < Math.min(W - 1, Math.ceil(W * b)); x++) if (f(x, y)) o.push([x, y]); return o.sort(() => r() - .5); };
  // special ground first
  for (const [ch, q] of Object.entries(R.tiles || {})) { let want = lv(q.n, n, 3); const run = lv(q.run, n, 1), [a, b] = q.at || [.15, .97];
    for (const [x, y] of cells((x, y) => q.on === "wall" ? G[y][x] === "#" && (free(x, y - 1) && free(x, y + 1) || free(x - 1, y) && free(x + 1, y)) : free(x, y), a, b)) { if (want <= 0) break;
      if (q.on === "wall") { G[y][x] = ch; want--; continue; }
      const l = []; for (let k = 0; k < run; k++) if (free(x + k, y) && x + k < W - 1) l.push([x + k, y]); else break; if (l.length < run) continue;
      if (q.block) { if (still(l, ch)) want--; } else { l.forEach(([i, j]) => G[j][i] = ch); want--; } } if (want > lv(q.n, n, 3) / 2) return null; }
  // the kit: obstacles, fences, pushable walls, mud
  if (!base) {
  let xs = lv(R.x, n, [4, 6, 8][n]); for (const [x, y] of cells(free)) { if (xs <= 0) break; if (still([[x, y]], "X")) xs--; } 
  if (xs > 0) for (const [x, y] of cells((x, y) => G[y][x] === "#" && N4.filter(([a, b]) => free(x + a, y + b)).length >= 2)) { if (xs <= 0) break; G[y][x] = "X"; xs--; }
  const between = (x, y) => G[y][x] === "#" && (free(x, y - 1) && free(x, y + 1) && G[y][x - 1] === "#" && G[y][x + 1] === "#");
  let fs = lv(R.fence, n, [1, 2, 3][n]); for (const [x, y] of cells(between)) { if (fs <= 0) break; G[y][x] = "F"; fs--; } if (fs > 0 && n === 0) return null;
  const walls = cells((x, y) => G[y][x] === "#").length; let ps = Math.max(2, Math.round(walls * lv(R.push, n, [.12, .07, .04][n]))); for (const [x, y] of cells((x, y) => between(x, y) || G[y][x] === "#" && free(x - 1, y) && free(x + 1, y) && G[y - 1][x] === "#" && G[y + 1][x] === "#")) { if (ps <= 0) break; if (N4.some(([a, b]) => "FI".includes(G[y + b][x + a]))) continue; G[y][x] = "I"; ps--; }
  let ms = lv(R.mud, n, [1, 2, 2][n]); for (const [x, y] of cells((x, y) => free(x, y) && free(x + 1, y) && free(x + 2, y) && y % 2)) { if (ms <= 0) break; [0, 1, 2].forEach(k => G[y][x + k] = "m"); ms--; }
  }
  // shrines, then the god and the level's own pieces, then goats
  const put = [], far = (x, y, d, l = put) => l.every(p => Math.hypot(p[0] - x, p[1] - y) >= d);
  const drop = (ch, k, at, o = {}) => { for (let i = 0; i < k; i++) { const a = at[0] + (at[1] - at[0]) * i / k, b = at[0] + (at[1] - at[0]) * (i + 1) / k; let done = false;
      for (const d of [o.apart || 4, 2.5, 1.5, 1]) { for (const [x, y] of cells((x, y) => (o.solid ? G[y][x] === "#" && N4.some(([i2, j2]) => free(x + i2, y + j2)) : free(x, y)) && (o.lane == null || y === o.lane), a, b)) { if (!far(x, y, d) || (o.dead && d > 1.5 && N4.filter(([i2, j2]) => pass(G[y + j2][x + i2])).length > 1)) continue; if (o.line && !(free(x - 1, y) && free(x + 1, y))) continue; if (o.jam && !still([[x, y]], ch)) continue; G[y][x] = ch; put.push([x, y]); done = true; break; } if (done) break; }
      if (!done) return false; } return true; };
  const sh = base ? 0 : lv(R.shrines, n, [2, 3, 4][n]); if (!drop("S", sh, [.25, .95])) return null;
  for (const [ch, q] of Object.entries(R.place || {})) { const k = lv(q.n, n, 1); if (k && !drop(ch, k, q.at || [.25, .95], q)) return null; }
  if (!base && !drop("g", lv(R.goats, n, [6, 8, 10][n]), R.goatAt || [.18, 1], { apart: 3, dead: r() < .5 })) return null;
  // after() may refuse a maze by returning false; whole(shut) says if every open square is still joined with those letters shut
  const whole = shut => { const p = c => pass(c) && !shut.includes(c); let k = 0; for (const row of G) for (const v of row) if (p(v)) k++; return reach(G, 4, 2, p).size === k; };
  if (R.after && R.after(G, n, { r, ri, pick, W, H, still, free, whole }) === false) return null;
  // every goat can walk to the pen
  const seen = reach(G, 4, 2, pass); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (G[y][x] === "g" && !seen.has(y * W + x)) return null;
  return G.map(a => a.join(""));
}
