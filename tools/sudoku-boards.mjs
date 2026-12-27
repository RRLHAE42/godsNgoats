// Makes the boards for sudoku/ and writes sudoku/levels.js. Same seed, same boards.
//   node tools/sudoku-boards.mjs
// Every board has exactly one answer and can be finished by looking (naked and hidden singles), with no guessing.
// Check the written file with: node tools/sudoku-check.mjs
import fs from "node:fs";
let seed = 20261227; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// n goats, pens bw wide and bh tall, count puzzles; from/to is how many goats already stand on the board, first puzzle to last
const KINDS = { easy: { n: 4, bw: 2, bh: 2, from: 9, to: 5, count: 100 }, medium: { n: 6, bw: 3, bh: 2, from: 22, to: 12, count: 300 }, hard: { n: 9, bw: 3, bh: 3, from: 46, to: 27, count: 600 } };
function units({ n, bw, bh }) {
  const U = [];
  for (let k = 0; k < n; k++) { U.push([...Array(n)].map((_, i) => k * n + i)); U.push([...Array(n)].map((_, i) => i * n + k)); }
  for (let y = 0; y < n; y += bh) for (let x = 0; x < n; x += bw) { const b = []; for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) b.push((y + j) * n + x + i); U.push(b); }
  return U;
}
function kit(K) { const U = units(K), P = [...Array(K.n ** 2)].map((_, c) => [...new Set(U.filter(u => u.includes(c)).flat())].filter(o => o !== c)); return { U, P }; }
const cands = (v, c, P, n) => { let m = (1 << n) - 1; for (const p of P[c]) if (v[p]) m &= ~(1 << (v[p] - 1)); return m; };
const bits = m => { let k = 0; while (m) { m &= m - 1; k++; } return k; };
function solve(v, P, n, cap, rand) {   // counts answers up to cap, always at the tightest spot; the first answer lands in out
  let count = 0, out = null; v = v.slice();
  (function go() {
    let best = -1, bm = 0, bk = 99;
    for (let c = 0; c < v.length; c++) if (!v[c]) { const m = cands(v, c, P, n), k = bits(m); if (k < bk) { best = c; bm = m; bk = k; if (k < 2) break; } }
    if (best < 0) { if (!count++) out = v.slice(); return; }
    let ds = []; for (let d = 1; d <= n; d++) if (bm & (1 << (d - 1))) ds.push(d); if (rand) shuffle(ds);
    for (const d of ds) { v[best] = d; go(); v[best] = 0; if (count >= cap) return; }
  })();
  return { count, out };
}
function byLooking(v, U, P, n) {
  v = v.slice(); let moved = true;
  while (moved && v.includes(0)) { moved = false;
    for (let c = 0; c < v.length; c++) if (!v[c]) { const m = cands(v, c, P, n); if (bits(m) === 1) { v[c] = 32 - Math.clz32(m); moved = true; } }
    for (const u of U) for (let d = 1; d <= n; d++) { if (u.some(c => v[c] === d)) continue; const s = u.filter(c => !v[c] && cands(v, c, P, n) & (1 << (d - 1))); if (s.length === 1) { v[s[0]] = d; moved = true; } }
  }
  return !v.includes(0);
}
const out = {}, seen = new Set();
for (const [name, K] of Object.entries(KINDS)) {
  const { U, P } = kit(K); out[name] = [];
  while (out[name].length < K.count) {
    const want = Math.round(K.from + (K.to - K.from) * out[name].length / (K.count - 1));
    const full = solve(Array(K.n ** 2).fill(0), P, K.n, 1, true).out, v = full.slice(); let left = v.length;
    for (const c of shuffle([...v.keys()])) { if (left <= want) break; const d = v[c]; v[c] = 0; if (byLooking(v, U, P, K.n) && solve(v, P, K.n, 2).count === 1) left--; else v[c] = d; }
    const s = v.join(""); if (left !== want || seen.has(s)) continue;
    seen.add(s); out[name].push(s);
  }
}
const text = `// The puzzles for Goat Sudoku, made by tools/sudoku-boards.mjs. Don't edit by hand: run that again, then tools/sudoku-check.mjs.
// n goats a row, pens bw wide and bh tall. Each puzzle is what stands there at the start, read row by row (0 = empty).
// They get harder from first to last. The answer isn't stored: sudoku.js works it out when a puzzle opens.
window.BOARDS = {
${Object.entries(KINDS).map(([k, K]) => `  ${k}: { n: ${K.n}, bw: ${K.bw}, bh: ${K.bh}, boards: \`\n${out[k].join("\n")}\n\`.trim().split("\\n") }`).join(",\n")}
};
`;
fs.writeFileSync(new URL("../sudoku/levels.js", import.meta.url), text);
for (const k in out) { const g = out[k].map(b => [...b].filter(c => c !== "0").length); console.log(k, g.length, "puzzles, goats at the start:", g[0], "to", g.at(-1)); }
