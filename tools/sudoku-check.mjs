// Checks every board in sudoku/levels.js with a second, separate solver (exact cover, not the one that made them):
// exactly one answer, no repeats.   node tools/sudoku-check.mjs
import fs from "node:fs";
const window = {}; new Function("window", fs.readFileSync(new URL("../sudoku/levels.js", import.meta.url), "utf8"))(window);
let bad = 0, total = 0; const seen = new Set();
function answers(start, n, bw, bh, cap = 2) {
  // columns: spot filled, goat d in row, in column, in pen; a choice covers four of them
  const S = n * n, cols = Array.from({ length: 4 * S }, () => new Set()), rows = new Map();
  for (let c = 0; c < S; c++) for (let d = 0; d < n; d++) {
    if (start[c] !== "0" && +start[c] !== d + 1) continue;
    const y = Math.floor(c / n), x = c % n, pen = Math.floor(y / bh) * (n / bw) + Math.floor(x / bw), id = c * n + d;
    const four = [c, S + y * n + d, 2 * S + x * n + d, 3 * S + pen * n + d]; rows.set(id, four); four.forEach(k => cols[k].add(id));
  }
  const open = new Set(cols.keys()), pick = [], found = [];
  (function go() {
    if (found.length >= cap) return;
    if (!open.size) { const a = Array(S); pick.forEach(id => a[Math.floor(id / n)] = id % n + 1); found.push(a.join("")); return; }
    let k = -1; for (const o of open) if (k < 0 || cols[o].size < cols[k].size) k = o;
    for (const id of [...cols[k]]) {
      const four = rows.get(id), undo = [];
      for (const f of four) { open.delete(f); for (const o of [...cols[f]]) for (const g of rows.get(o)) if (g !== f && cols[g].delete(o)) undo.push([g, o]); }
      pick.push(id); go(); pick.pop();
      while (undo.length) { const [g, o] = undo.pop(); cols[g].add(o); } four.forEach(f => open.add(f));
    }
  })();
  return found;
}
for (const [name, B] of Object.entries(window.BOARDS)) for (const [i, start] of B.boards.entries()) {
  total++; const a = answers(start, B.n, B.bw, B.bh), why = [];
  if (start.length !== B.n ** 2) why.push("wrong size"); if (a.length !== 1) why.push(a.length ? "more than one answer" : "no answer"); if (seen.has(start)) why.push("repeated");
  seen.add(start); if (why.length) { bad++; console.log(name, i + 1, why.join(", ")); }
}
// the checker must also notice a bad board: an empty one has many answers, two 1s in a row have none
if (answers("0".repeat(16), 4, 2, 2).length < 2 || answers("11" + "0".repeat(14), 4, 2, 2).length) { bad++; console.log("checker is broken"); }
console.log(`${total} puzzles checked, ${bad} bad`); process.exit(bad ? 1 : 0);
