// Gods N Goats mahjong: the page. Rules are in logic.js, boards in boards.js, pictures in tiles.js + art/.
{
const $ = id => document.getElementById(id), T = MJ_TILES, S = T.size, BOARDS = MJ_BOARDS.flatMap(p => p.boards.map(b => ({ ...b, pack: p.pack })));
const PACK = Object.fromEntries(T.packs.map(p => [p.id, p])), GODNAME = Object.fromEntries(BOARDS.map(b => [b.id, b.name]));
const cv = $("board"), g = cv.getContext("2d"), KEY = "gngMahjong3", still = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const store = { get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { return {}; } }, set(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (_) { /* private window: no saving */ } } };
let size = store.get().size || "easy", board = BOARDS[0], G = null, sel = -1, hint = null, focus = -1, showFocus = false, anims = [], geo = null, rot = false, raf = 0, sprites = new Map(), pats = {};

// ---------- pictures ----------
const pics = {}, pic = src => pics[src] || (pics[src] = new Promise(ok => { const im = new Image(); im.onload = () => { im.ok = true; ok(im); }; im.onerror = () => ok(im); im.src = src; pics["=" + src] = im; }));
const now = src => { const im = pics["=" + src]; return im && im.ok ? im : null; };
const sheetOf = god => `art/tiles/${god}.webp`, tex = n => `art/board/${n}.png`, runs = god => `art/run/${god}.png`;
const RUNNERS = new Set(["persephone", "hades", "pan", "dionysus", "athena", "hera", "sobek", "baal", "cernunnos", "tapio", "pachamama", "ahpuch"]);   // gods with a goat (or llama) of their own

// ---------- a game ----------
function start(b, sz) {
  const seed = (Date.now() ^ (Math.random() * 1e9)) >>> 0; board = b; size = sz;
  const n = MJ.newGame(T.tiles, b.id, sz, seed);
  G = { board: b.id, size: sz, seed, pos: n.pos, face: n.face, on: n.pos.map(() => 1), past: [], total: n.pos.length / 2 };
  open(); say(`${b.name}'s board. Find two tiles that match.`); save();
}
function resume(s) { const b = BOARDS.find(b => b.id === s.board); if (!b || s.face.some(f => !T.tiles[f] || T.tiles[f].god !== b.id)) return false; board = b; size = s.size; G = s; open(); say(`Back on ${b.name}'s board.`); return true; }
function open() {
  G.L = MJ.links(G.pos); sel = -1; hint = null; focus = -1; anims = []; sprites.clear(); pats = {};
  $("home").hidden = true; $("play").hidden = false; $("done").hidden = true; document.body.classList.add("playing");
  $("godName").textContent = board.name; $("who").hidden = board.art === "standin"; $("token").hidden = board.art !== "standin"; $("token").textContent = board.name;
  if (board.art !== "standin") { $("who").src = `art/gods/${board.id}.png`; $("who").alt = board.name; }
  $("play").style.setProperty("--deep", board.deep); $("play").style.setProperty("--back", board.back); 
  layout(); count(); Promise.all([sheetOf(board.id), board.edge && tex(board.edge), board.ground && tex(board.ground), RUNNERS.has(board.id) && runs(board.id)].filter(Boolean).map(pic)).then(() => { sprites.clear(); pats = {}; draw(); });
  check();
}
const save = () => store.set({ size, game: G && G.on.some(Boolean) ? { board: G.board, size: G.size, seed: G.seed, pos: G.pos, face: G.face, on: G.on, past: G.past, total: G.total } : null });
const left = () => G.on.filter(Boolean).length / 2;
function count() { $("count").textContent = `${G.total - left()} of ${G.total}`; $("undo").disabled = !G.past.length; }
let sayT = 0; function say(t) { $("msg").textContent = t; }

// ---------- sizes ----------
function layout() {
  if (!G) return;
  const coarse = matchMedia("(pointer: coarse)").matches; rot = coarse && innerHeight > innerWidth && Math.min(innerWidth, innerHeight) < 600;
  const W = rot ? innerHeight : innerWidth, H = rot ? innerWidth : innerHeight; document.body.classList.toggle("rot", rot); document.body.classList.toggle("tall", !rot && H > W * 1.05);
  document.body.classList.toggle("small", H < 480);
  const box = $("stage"), w = Math.max(200, box.clientWidth), h = Math.max(160, box.clientHeight), dpr = Math.min(3, window.devicePixelRatio || 1);
  const mx = Math.max(...G.pos.map(p => p.x)) + 2, my = Math.max(...G.pos.map(p => p.y)) + 2, mz = Math.max(...G.pos.map(p => p.z)), edge = H < 480 ? 7 : 16;
  // one tile: tw wide, th tall, th = 1.08 tw; each layer sits d up and to the left, and the tile's back shows d to the right and below
  const k = .1, need = (n, m) => n / 2 + k * (m + 1.4), tw = Math.floor(Math.min((w - edge * 2 - 4) / need(mx, mz), (h - edge * 2 - 4) / (my / 2 * 1.08 + k * (mz + 1.4)), 120)), th = Math.floor(tw * 1.08), d = Math.max(3, Math.round(tw * k));
  const bw = mx / 2 * tw + d * (mz + 1), bh = my / 2 * th + d * (mz + 1);
  geo = { w, h, dpr, tw, th, d, edge, ox: Math.round((w - bw) / 2 + d * mz), oy: Math.round((h - bh) / 2 + d * mz) };
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + "px"; cv.style.height = h + "px"; sprites.clear(); pats = {}; draw();
}
const place = i => { const p = G.pos[i]; return { x: geo.ox + p.x / 2 * geo.tw - p.z * geo.d, y: geo.oy + p.y / 2 * geo.th - p.z * geo.d }; };
const order = () => { const a = []; G.on.forEach((v, i) => { if (v) a.push(i); }); return a.sort((a, b) => G.pos[a].z - G.pos[b].z || (G.pos[a].x + G.pos[a].y) - (G.pos[b].x + G.pos[b].y)); };

// ---------- drawing ----------
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const hexmix = (a, b, t) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(",")})`; };
function sprite(face, dim) {
  const key = face + (dim ? "d" : ""); if (sprites.has(key)) return sprites.get(key);
  const { tw, th, d, dpr } = geo, r = Math.max(4, tw * .12), c = canvas((tw + d + 4) * dpr, (th + d + 4) * dpr), x = c.getContext("2d"); x.scale(dpr, dpr); x.translate(1, 1);
  const line = "#2b1c16", w = tw - 1, h = th - 1;
  // back: the god's colour, then a strip of ivory under the face, like a real two-part tile
  for (let i = d; i > 0; i--) { rr(x, i, i, w, h, r); x.fillStyle = i > d * .45 ? hexmix(board.back, "#000000", .18) : "#d9c79c"; x.fill(); }
  rr(x, d, d, w, h, r); x.lineWidth = 1.4; x.strokeStyle = line; x.stroke();
  rr(x, 0, 0, w, h, r); const f = x.createLinearGradient(0, 0, w, h); f.addColorStop(0, "#fffdf4"); f.addColorStop(1, "#f6e9c8"); x.fillStyle = f; x.fill();
  const t = T.tiles[face], sheet = now(sheetOf(t.god)), p = Math.max(1.5, tw * .045), a = w - p * 2, sx = t.n % T.cols * S, sy = Math.floor(t.n / T.cols) * S;
  x.save(); rr(x, 0, 0, w, h, r); x.clip(); x.imageSmoothingQuality = "high"; if (sheet) x.drawImage(sheet, sx, sy, S, S, p, (h - a) / 2, a, a);
  if (dim) { x.fillStyle = "rgba(38,30,46,.42)"; x.fillRect(0, 0, w, h); } x.restore();
  rr(x, 0, 0, w, h, r); x.lineWidth = 1.6; x.strokeStyle = line; x.stroke(); sprites.set(key, c); return c;
}
function ground() {
  const { w, h, edge, dpr } = geo, im = board.ground && now(tex(board.ground)), ed = board.edge && now(tex(board.edge)), t = Math.round(Math.max(56, Math.min(112, h / 5)));
  const fill = (img, s) => { for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) g.drawImage(img, x, y, s + .5, s + .5); };
  if (ed) fill(ed, Math.round(t * .7)); else { g.fillStyle = hexmix(board.back, "#000000", .25); g.fillRect(0, 0, w, h); }   // no hedge drawn yet: a plain rim
  g.save(); rr(g, edge, edge, w - edge * 2, h - edge * 2, 12); g.clip(); g.fillStyle = board.deep; g.fillRect(0, 0, w, h); if (im) fill(im, t);
  if (im) { g.globalAlpha = .74; g.fillStyle = board.deep; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
  else { const s = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.hypot(w, h) / 2); s.addColorStop(0, hexmix(board.deep, board.back, .16)); s.addColorStop(1, board.deep); g.fillStyle = s; g.fillRect(0, 0, w, h); }   // no floor drawn yet: plain, a little lighter in the middle
  g.restore();
  rr(g, edge, edge, w - edge * 2, h - edge * 2, 12); g.lineWidth = 3; g.strokeStyle = "#1a110c"; g.stroke();
}
function draw() {
  if (!G || !geo) return; const { dpr, tw, th, d } = geo, t = performance.now(); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (!pats.base || pats.w !== cv.width || pats.h !== cv.height) { ground(); const c = canvas(cv.width, cv.height); c.getContext("2d").drawImage(cv, 0, 0); pats = { base: c, w: cv.width, h: cv.height }; }
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(pats.base, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const all = order(), shakes = new Map(anims.filter(a => a.shake !== undefined).map(a => [a.shake, a]));
  g.fillStyle = "rgba(0,0,0,.26)"; for (const i of all) { const p = place(i); rr(g, p.x + d * 1.9, p.y + d * 1.9, tw, th, tw * .14); g.fill(); }
  for (const i of all) {
    const p = place(i), free = MJ.isFree(G.L, G.on, i), up = i === sel ? Math.max(3, d * .9) : 0; let sx = 0;
    if (shakes.has(i)) { const a = shakes.get(i), k = (t - a.t0) / a.ms; sx = Math.sin(k * Math.PI * 5) * 4 * (1 - k); }
    const c = sprite(G.face[i], !free); g.drawImage(c, p.x - 1 - up + sx, p.y - 1 - up, c.width / dpr, c.height / dpr);
    const ring = (col, lw) => { rr(g, p.x - up + sx + 1, p.y - up + 1, tw - 3, th - 3, tw * .11); g.lineWidth = lw + 3; g.strokeStyle = "#1a110c"; g.stroke(); g.lineWidth = lw; g.strokeStyle = col; g.stroke(); };
    if (i === sel) ring("#ffc21a", 4); else if (hint && hint.includes(i)) ring("#3fe0ff", 4); else if (showFocus && i === focus) ring("#ffffff", 3);
  }
  for (const a of anims) if (a.pair) {   // the pair meets in the middle, then the god's own goat trots home (or gold sparks fly, where no goat is drawn yet)
    const k = Math.min(1, (t - a.t0) / a.ms), e = Math.min(1, k / .45), q = e * e * (3 - 2 * e), cx = (a.p[0].x + a.p[1].x) / 2, cy = (a.p[0].y + a.p[1].y) / 2;
    if (k < .55) a.p.forEach((p, n) => { const c = sprite(a.face, false), off = (n ? .5 : -.5) * tw * .96, x = p.x + (cx + off - p.x) * q, y = p.y + (cy - p.y) * q; g.globalAlpha = k < .42 ? 1 : 1 - (k - .42) / .13; g.drawImage(c, x - 1, y - 1, c.width / dpr, c.height / dpr); });
    if (k > .42) { const m = (k - .42) / .58, s = tw * .95, im = RUNNERS.has(board.id) && now(runs(board.id)); g.globalAlpha = m > .85 ? (1 - m) / .15 : 1;
      if (im) { const x = cx + tw / 2 + (-s - cx) * m * m, y = cy + (th - s) / 2 - Math.abs(Math.sin(m * 14)) * 5, f = Math.floor(t / 110) % 2; g.save(); g.translate(x + s, y); g.scale(-1, 1); g.drawImage(im, f * 130, 0, 130, 110, 0, 0, s, s * 110 / 130); g.restore(); }
      else if (!RUNNERS.has(board.id)) for (let n = 0; n < 10; n++) { const q = n / 10 * Math.PI * 2, r = tw * (.3 + .9 * Math.sqrt(m)); g.globalAlpha = 1 - m; g.beginPath(); g.arc(cx + tw / 2 + Math.cos(q) * r, cy + th / 2 + Math.sin(q) * r, tw * .07 * (1 - m * .5), 0, 7); g.fillStyle = "#ffd75a"; g.fill(); g.lineWidth = 1.5; g.strokeStyle = "#1a110c"; g.stroke(); } }
    g.globalAlpha = 1;
  }
  anims = anims.filter(a => t - a.t0 < a.ms); cancelAnimationFrame(raf); if (anims.length) raf = requestAnimationFrame(draw);
}

// ---------- playing ----------
function hit(x, y) {
  const { tw, th, d } = geo, all = order().reverse(), within = (i, m) => { const p = place(i); return x >= p.x - m && x < p.x + tw + d + m && y >= p.y - m && y < p.y + th + d + m; };
  const top = all.find(i => within(i, 0)); if (top !== undefined && MJ.isFree(G.L, G.on, top)) return top;
  // a finger that lands just off a free tile still gets it
  let best = -1, bd = 1e9; for (const i of all) if (MJ.isFree(G.L, G.on, i) && within(i, 9)) { const p = place(i), q = Math.hypot(x - p.x - tw / 2, y - p.y - th / 2); if (q < bd) { bd = q; best = i; } }
  if (best >= 0) return best; return top === undefined ? -1 : top;
}
const label = i => T.tiles[G.face[i]].name;
function tap(i) {
  if (i < 0) { sel = -1; draw(); return; }
  if (!MJ.isFree(G.L, G.on, i)) {
    const l = G.L[i]; say(l.up.some(j => G.on[j]) ? "Stuck: another tile is on top of that one." : "Stuck: that one is shut in on both sides.");
    if (!still()) anims.push({ shake: i, t0: performance.now(), ms: 320 }); draw(); return;
  }
  hint = null; focus = i;
  if (sel === i) { sel = -1; draw(); return; }
  if (sel >= 0 && G.face[sel] === G.face[i]) return take(sel, i);
  const was = sel; sel = i; say((was >= 0 ? "Not a match. Now find: " : "") + label(i) + "."); draw();
}
function take(a, b) {
  const p = [place(a), place(b)]; G.on[a] = G.on[b] = 0; G.past.push([a, b]); sel = -1; hint = null;
  if (!still()) anims.push({ pair: 1, p, face: G.face[a], t0: performance.now(), ms: 1150 });
  const n = left(); say(n ? `${T.tiles[G.face[a]].name}! One goat home, ${n} to go.` : "All home!"); count(); save(); draw(); check();
}
function undo() { const p = G.past.pop(); if (!p) return; if (p.length === 2) { G.on[p[0]] = G.on[p[1]] = 1; } else { Object.assign(G, { pos: p[2].pos, face: p[2].face, on: p[2].on }); G.L = MJ.links(G.pos); layout(); } sel = -1; hint = null; $("done").hidden = true; say(p.length === 2 ? "Put the last pair back." : "Put the tiles back as they were."); count(); save(); draw(); }
function askHint() {
  const m = MJ.matches(G.L, G.on, G.face); if (!m.length) return check();
  const way = MJ.findWay(G.L, G.on, G.face, MJ.rng(Date.now()), 60); hint = way ? way[0] : m[0]; sel = -1;
  say(way ? `Try these two: ${T.tiles[G.face[hint[0]]].name}.` : `These two match, but you may need Undo or Shuffle later.`); draw();
}
function reshuffle() {
  if (left() < 1) return; const old = { pos: G.pos, face: G.face, on: G.on }, r = MJ.again(G.pos, G.on, G.face, MJ.rng((Date.now() ^ 0x5bd1) >>> 0));
  G.past.push(["shuffle", 0, old]); G.pos = r.pos; G.face = r.face; G.on = r.pos.map(() => 1); G.L = MJ.links(G.pos); sel = -1; hint = null; $("done").hidden = true;
  say(r.flat ? "Set out flat and dealt again. This can be cleared." : "Dealt again. This can be cleared."); layout(); count(); save();
}
function check() {
  const n = left(), show = (h, t, ...btn) => { $("doneH").textContent = h; $("doneT").textContent = t; for (const b of ["dShuffle", "dUndo", "dAgain", "dBoards"]) $(b).hidden = !btn.includes(b); $("done").hidden = false; const f = $(btn[0]); setTimeout(() => f.focus({ preventScroll: true }), 30); };
  if (!n) show("Every goat is home", `You cleared ${board.name}'s board: ${G.total} pairs.`, "dAgain", "dBoards");
  else if (!MJ.matches(G.L, G.on, G.face).length) show("No two tiles match", `${n} ${n === 1 ? "pair is" : "pairs are"} left. Shuffle them and keep going, or undo your last match.`, "dShuffle", ...(G.past.length ? ["dUndo"] : []));
  else $("done").hidden = true;
}
const point = e => { const r = cv.getBoundingClientRect(); return rot ? [e.clientY - r.top, r.right - e.clientX] : [e.clientX - r.left, e.clientY - r.top]; };
cv.addEventListener("pointerdown", e => { if (e.button) return; e.preventDefault(); showFocus = false; tap(hit(...point(e))); });
cv.addEventListener("pointermove", e => { if (e.pointerType === "mouse" && G) { const i = hit(...point(e)); cv.style.cursor = i >= 0 && MJ.isFree(G.L, G.on, i) ? "pointer" : "default"; } });
$("hint").onclick = askHint; $("undo").onclick = undo; $("shuffle").onclick = reshuffle; $("boards").onclick = home; $("dShuffle").onclick = reshuffle; $("dUndo").onclick = undo; $("dBoards").onclick = home; $("dAgain").onclick = () => start(board, size);
addEventListener("keydown", e => {
  if ($("play").hidden || !$("done").hidden) return; const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (dir) { e.preventDefault(); showFocus = true; const f = MJ.frees(G.L, G.on); if (focus < 0 || !G.on[focus]) { focus = f[0]; draw(); return; }
    const c = place(focus); let b = -1, bd = 1e9; for (const i of f) { if (i === focus) continue; const p = place(i), dx = p.x - c.x, dy = p.y - c.y, al = dx * dir[0] + dy * dir[1], ac = Math.abs(dx * dir[1]) + Math.abs(dy * dir[0]); if (al > 2 && al + ac * 2 < bd) { bd = al + ac * 2; b = i; } } if (b >= 0) focus = b; say(label(focus) + "."); draw(); }
  else if ((e.key === "Enter" || e.key === " ") && document.activeElement === cv) { e.preventDefault(); if (focus >= 0 && G.on[focus]) tap(focus); }
  else if (e.key === "h") askHint(); else if (e.key === "u") undo();
});
let rz = 0; addEventListener("resize", () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(layout); }); addEventListener("orientationchange", () => setTimeout(layout, 250));

// ---------- the board picker ----------
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
function home() {
  if (G) save(); document.body.classList.remove("playing", "rot", "tall", "small"); $("play").hidden = true; $("home").hidden = false; $("all").hidden = true; $("pick").hidden = false; const s = store.get().game; $("resume").hidden = !s;
  if (s) $("resume").textContent = `Keep playing ${GODNAME[s.board]}'s board`; scrollTo(0, 0);
}
for (const [k, s] of Object.entries(MJ.SHAPES)) { const b = el("button", "", s.name); b.type = "button"; b.id = "size-" + k; b.append(el("small", "", s.note)); b.onclick = () => { size = k; store.set({ ...store.get(), size }); sizes(); }; $("sizes").append(b); }
const sizes = () => Object.keys(MJ.SHAPES).forEach(k => $("size-" + k).setAttribute("aria-pressed", k === size)); sizes();
for (const p of MJ_BOARDS) {
  const pk = PACK[p.pack], sec = el("section"), h = el("h2", "", pk.name); sec.append(h); const wait = MJ_SHOW_STATUS && pk.reader;
  if (wait) h.append(el("span", "wait", p.boards.length ? "Waiting on a sensitivity reader" : "No boards until a sensitivity reader says yes")); const row = el("div", "row");
  for (const b of p.boards) {
    const c = el("button", "god"); c.type = "button"; c.style.setProperty("--deep", b.deep); c.style.setProperty("--back", b.back); c.style.backgroundImage = b.ground ? `linear-gradient(${b.deep}b8,${b.deep}b8),url("${tex(b.ground)}")` : `linear-gradient(${b.deep},${b.deep})`; c.style.borderColor = b.back;
    if (b.art === "standin") c.append(el("span", "tok", b.name[0])); else { const im = el("img"); im.loading = "lazy"; im.alt = ""; im.src = `art/gods/${b.id}.png`; c.append(im); }
    const t = el("span", "nm", b.name); if (MJ_SHOW_STATUS && b.art === "standin") t.append(el("small", "", "Stand-in board")); c.append(t); c.onclick = () => start(BOARDS.find(x => x.id === b.id), size); row.append(c);
  }
  if (p.boards.length) sec.append(row); $("packs").append(sec);
}
let listed = false; function sheet() {   // every tile, under the one god whose board deals it; built when first opened
  if (listed) return; listed = true;
  for (const b of BOARDS) {
    const list = T.tiles.filter(t => t.god === b.id), h = el("h2", "", b.name); h.append(el("span", "num", `${list.length} pictures${list[0].sketch ? ", stand-in sketches" : ""}`)); const row = el("div", "tiles"), rows = Math.ceil(list.length / T.cols);
    for (const t of list) { const f = el("figure"), d = el("div", "tile"); d.style.backgroundImage = `url("${sheetOf(b.id)}")`; d.style.backgroundPosition = `${t.n % T.cols / (T.cols - 1) * 100}% ${rows > 1 ? Math.floor(t.n / T.cols) / (rows - 1) * 100 : 0}%`; d.style.backgroundSize = `${T.cols * 100}% auto`; f.append(d, el("figcaption", "", t.name)); row.append(f); }
    $("sheet").append(h, row);
  }
}
$("seeAll").onclick = () => { sheet(); $("pick").hidden = true; $("all").hidden = false; scrollTo(0, 0); }; $("allBack").onclick = home; $("resume").onclick = () => { const s = store.get().game; if (!s || !resume(s)) home(); };
// Opened by the arcade menu with a board in the address (#hades): go straight to that board.
const want = BOARDS.find(b => "#" + b.id === location.hash); home(); if (want) start(want, size);
window.MJ_PAGE = { start: (id, s) => start(BOARDS.find(b => b.id === id), s), home, get G() { return G; }, get geo() { return geo; }, get rot() { return rot; }, place, draw, get sel() { return sel; }, get hint() { return hint; }, BOARDS };
}
