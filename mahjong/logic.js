// Gods N Goats mahjong: the rules, with no drawing in here, so tools/check.cjs can test them without a browser.
// Solo tile matching (AI assumption: not the four-player game). A tile is free when nothing lies on it and its left or right side is open.
// Every deal is built by taking the board apart in pairs, so one way to clear it is known before the first tap.
(root => {
  // Layouts: rows of a layer, one letter a tile. Positions are in half tiles, so a layer can sit across the seams of the one below. Six rows at most,
  // so tiles stay big enough to tap on a phone held sideways. The three shapes and their names are AI assumptions.
  const SHAPES = {
    easy: { name: "Easy", note: "48 tiles", layers: [
      { x: 0, y: 0, rows: [".xxxxxx.", "xxxxxxxx", "xxxxxxxx", "xxxxxxxx", ".xxxxxx."] },
      { x: 4, y: 2, rows: ["xxxx", "xxxx", "xxxx"] }] },
    medium: { name: "Medium", note: "72 tiles", layers: [
      { x: 0, y: 0, rows: ["..xxxxxx..", ".xxxxxxxx.", "xxxxxxxxxx", "xxxxxxxxxx", ".xxxxxxxx.", "..xxxxxx.."] },
      { x: 5, y: 2, rows: [".xxx.", "xxxxx", "xxxxx", ".xxx."] },
      { x: 7, y: 4, rows: ["xxx", "xxx"] },
      { x: 9, y: 5, rows: ["xx"] }] },
    hard: { name: "Hard", note: "108 tiles", layers: [
      { x: 0, y: 0, rows: [".xxxxxxxxxx.", "xxxxxxxxxxxx", "xxxxxxxxxxxx", "xxxxxxxxxxxx", "xxxxxxxxxxxx", ".xxxxxxxxxx."] },
      { x: 4, y: 2, rows: ["xxxxxxxx", "xxxxxxxx", "xxxxxxxx", "xxxxxxxx"] },
      { x: 9, y: 4, rows: ["xxx", "xxx"] },
      { x: 10, y: 5, rows: ["xx"] }] }
  };
  function layout(size) {
    const out = []; let z = -1;
    for (const l of SHAPES[size].layers) {
      z++;
      l.rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === "x") out.push({ x: l.x + i * 2, y: l.y + j * 2, z }); }));
    }
    return out;
  }
  const over = (a, b) => Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;
  // for each tile: what lies on it, what touches its left, what touches its right
  function links(pos) {
    return pos.map((a, i) => { const up = [], left = [], right = [];
      pos.forEach((b, j) => { if (i === j) return;
        if (b.z > a.z && over(a, b)) up.push(j);
        else if (b.z === a.z && Math.abs(a.y - b.y) < 2) { if (b.x < a.x && a.x - b.x <= 2) left.push(j); else if (b.x > a.x && b.x - a.x <= 2) right.push(j); } });
      return { up, left, right }; });
  }
  const isFree = (L, on, i) => on[i] && !L[i].up.some(j => on[j]) && !(L[i].left.some(j => on[j]) && L[i].right.some(j => on[j]));
  const frees = (L, on) => { const a = []; for (let i = 0; i < on.length; i++) if (isFree(L, on, i)) a.push(i); return a; };
  const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // Take the board apart in pairs of free tiles. Returns the order, or null when this shape can't be cleared (two tiles left in one stack).
  function takeApart(pos, rnd, tries = 400) {
    const L = links(pos);
    for (let t = 0; t < tries; t++) {
      const on = pos.map(() => true), order = []; let left = pos.length;
      while (left) {
        const f = shuffle(frees(L, on), rnd); if (f.length < 2) break;
        // tall stacks first more often than not, or the last two tiles end up in one stack
        if (rnd() < .6) f.sort((a, b) => pos[b].z - pos[a].z);
        order.push([f[0], f[1]]); on[f[0]] = on[f[1]] = false; left -= 2;
      }
      if (!left) return order;
    }
    return null;
  }
  // pairs: list of picture numbers, one entry a pair. Returns the picture on each position and the known way to clear it.
  function deal(pos, pairs, rnd) {
    const order = takeApart(pos, rnd); if (!order) return null;
    const face = new Array(pos.length), p = shuffle(pairs.slice(), rnd);
    order.forEach(([a, b], k) => { face[a] = face[b] = p[k]; });
    return { face, order };
  }
  // Replays a list of pairs by the real rules. True only when every step is legal and nothing is left.
  function proves(pos, face, order) {
    const L = links(pos), on = pos.map(() => true);
    for (const [a, b] of order) { if (a === b || face[a] !== face[b] || !isFree(L, on, a) || !isFree(L, on, b)) return false; on[a] = on[b] = false; }
    return on.every(v => !v);
  }
  function matches(L, on, face) {
    const by = new Map(), out = []; for (const i of frees(L, on)) { const k = face[i]; if (!by.has(k)) by.set(k, []); by.get(k).push(i); }
    for (const a of by.values()) for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) out.push([a[i], a[j]]);
    return out;
  }
  // Looks for a way to clear what is left by playing it out many times. Finding none in the time given doesn't prove there is none.
  function findWay(L, on0, face, rnd, tries) {
    for (let t = 0; t < tries; t++) {
      const on = on0.slice(), way = [];
      for (;;) {
        const m = matches(L, on, face); if (!m.length) break;
        const cnt = new Map(); on.forEach((v, i) => { if (v) cnt.set(face[i], (cnt.get(face[i]) || 0) + 1); });
        const sure = m.filter(([a]) => cnt.get(face[a]) === 2), pick = sure.length ? sure[0] : m[Math.floor(rnd() * m.length)];   // the last pair of a picture is always safe to take
        way.push(pick); on[pick[0]] = on[pick[1]] = false;
      }
      if (on.every(v => !v)) return way;
    }
    return null;
  }
  // Deal the tiles that are left again, into the same places. If those places can't be cleared, set the tiles out flat instead.
  function again(pos, on, face, rnd, size) {
    const idx = on.map((v, i) => v ? i : -1).filter(i => i >= 0), cnt = new Map();
    idx.forEach(i => cnt.set(face[i], (cnt.get(face[i]) || 0) + 1));
    const pairs = []; cnt.forEach((n, k) => { for (let i = 0; i < n / 2; i++) pairs.push(k); });
    let p = idx.map(i => pos[i]), d = deal(p, pairs, rnd), flat = false;
    if (!d) { flat = true; const n = idx.length, cols = Math.max(2, Math.ceil(n / 5)); p = Array.from({ length: n }, (_, i) => ({ x: (i % cols) * 2, y: Math.floor(i / cols) * 2, z: 0 })); d = deal(p, pairs, rnd); }
    return { pos: p, face: d.face, order: d.order, flat };
  }
  // Which pictures go in a deal: only the board god's own (Kelly's rule). Four of each when the god has enough; a god with fewer repeats its pictures evenly,
  // always in twos. The god's face is in every deal.
  function choose(tiles, god, pairs, rnd) {
    const own = tiles.map((t, i) => i).filter(i => tiles[i].god === god), k = Math.min(own.length, Math.floor(pairs / 2)), kinds = [own[0], ...shuffle(own.slice(1), rnd).slice(0, k - 1)];
    return Array.from({ length: pairs }, (_, n) => kinds[n % kinds.length]);
  }
  function newGame(tiles, god, size, seed) {
    const rnd = rng(seed), pos = layout(size), pairs = choose(tiles, god, pos.length / 2, rnd);
    for (;;) { const d = deal(pos, pairs, rnd); if (d && proves(pos, d.face, d.order)) return { pos, face: d.face, order: d.order, kinds: [...new Set(pairs)] }; }
  }
  const api = { SHAPES, layout, links, isFree, frees, matches, findWay, takeApart, deal, proves, again, choose, newGame, rng };
  root.MJ = api; if (typeof module !== "undefined") module.exports = api;
})(typeof window === "undefined" ? globalThis : window);
