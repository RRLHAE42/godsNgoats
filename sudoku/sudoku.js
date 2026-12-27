// Goat Sudoku. Kelly (Dec 27): "you take each type of goat and you put little blankets on them with the numbers... when you fill in
// the number, it appears in the form of a goat... lining them all up, and you can like drag them around", "a fun haptic way to move
// them around", "a deep number of puzzles". Everything else here (sizes, names, sounds, help) is an AI assumption.
// levels.js holds the puzzles, look.js the board's look and the goats. This file holds the rules, the dragging and the feel.
{
const $ = id => document.getElementById(id), BOARDS = window.BOARDS, GOATS = window.GOATS;
const LOOKS = window.LOOKS;
const KINDS = ["easy", "medium", "hard"], NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
const play = $("play"), board = $("board"), herd = $("herd"), fly = $("fly");
const calm = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

// ---------- what is kept on this phone or computer ----------
// going: the puzzle under way at each size. done: how many, and which, are finished.
const KEY = "gngSudoku1"; let kept = { going: {}, done: { easy: [], medium: [], hard: [] }, met: [], sound: true };
try { const k = JSON.parse(localStorage.getItem(KEY)); if (k && k.done && k.going) kept = Object.assign(kept, k); } catch (_) { /* nothing kept */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch (_) { /* a viewer that keeps nothing */ } };

// ---------- the board's look ----------
const VARS = Object.keys(LOOKS.meadow).filter(k => !["name", "pack"].includes(k));
const lookVars = id => { const L = { ...LOOKS.meadow, ...LOOKS[id] }; return VARS.map(k => [k, L[k]]); };
function wear(id) {
  if (!LOOKS[id]) id = "meadow"; kept.look = id;
  for (const [k, v] of lookVars(id)) document.documentElement.style.setProperty("--" + k, v);
  const god = LOOKS[id].god; $("god").hidden = !god; if (god) $("god").src = god; document.documentElement.classList.toggle("godboard", id !== "meadow");
  $("nowboard").textContent = `Board: ${LOOKS[id].name}`; $("boardList").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.look === id));
}
function listBoards() {
  const marks = window.MJ_SHOW_STATUS, card = id => {
    const L = LOOKS[id], v = Object.fromEntries(lookVars(id));
    return `<button type="button" data-look="${id}" style="--card:#fbf3dc"><span class="mini" style="${["shade", "rim", "spot", "spot2"].map(k => `--${k}:${v[k]}`).join(";")};background:${v.page}">` +
      (L.god ? `<img class="g" src="${L.god}" alt="" loading="lazy">` : `<span class="tok">${id === "meadow" ? "" : L.name[0]}</span>`) + `<span class="b"><i>${goat(1)}</i><i>${goat(2)}</i><i>${goat(3)}</i></span></span><span>${L.name}${marks && L.standin ? "<small>Stand-in board</small>" : ""}</span></button>`;
  };
  const row = (title, ids, note) => `<h3>${title}${note ? `<small>${note}</small>` : ""}</h3>${ids.length ? `<div class="set">${ids.map(card).join("")}</div>` : ""}`;
  $("boardList").innerHTML = row(LOOKS.meadow.pack, ["meadow"]) + Object.entries(window.PACKS).map(([p, [name, reader]]) => {
    const ids = Object.keys(LOOKS).filter(id => LOOKS[id].pack === p); if (!ids.length && !marks) return "";
    return row(name, ids, reader && marks ? (ids.length ? "Waiting on a sensitivity reader" : "No boards until a sensitivity reader says yes") : "");
  }).join("");
}
let backTo = null;
function boards(on) {
  $("boards").hidden = !on; if (on) { backTo = document.activeElement; if (!$("boardList").firstChild) { listBoards(); wear(kept.look); } $("boards").scrollTop = 0; $("boardsDone").focus({ preventScroll: true }); }
  else { if (!play.hidden) fit(); if (backTo && backTo.focus) backTo.focus({ preventScroll: true }); }
}
$("boardList").addEventListener("click", e => { const b = e.target.closest("[data-look]"); if (!b) return; wear(b.dataset.look); keep(); wakeSound(); feel("tick"); });
$("boardsDone").onclick = () => boards(false); document.querySelectorAll(".pickboard").forEach(b => b.onclick = () => boards(true));

// ---------- the puzzle ----------
let G = null;   // { kind, i, n, bw, bh, first[], now[], marks[], answer[], peers[], back[], helps }
let picked = -1, armed = 0, maybe = false, doubt = -1;
function lay(n, bw, bh) {
  const pen = c => Math.floor(Math.floor(c / n) / bh) * n + Math.floor((c % n) / bw);
  return [...Array(n * n).keys()].map(c => [...Array(n * n).keys()].filter(o => o !== c && (Math.floor(o / n) === Math.floor(c / n) || o % n === c % n || pen(o) === pen(c))));
}
const free = (v, c, peers, n) => { const s = []; for (let d = 1; d <= n; d++) if (!peers[c].some(p => v[p] === d)) s.push(d); return s; };
function solve(v, peers, n) {
  v = v.slice(); let steps = 0;
  const go = () => {
    let best = -1, opts = null; steps++;
    for (let c = 0; c < v.length; c++) if (!v[c]) { const f = free(v, c, peers, n); if (!opts || f.length < opts.length) { best = c; opts = f; if (f.length < 2) break; } }
    if (best < 0) return true;
    for (const d of opts) { v[best] = d; if (go()) return true; } v[best] = 0; return false;
  };
  return go() ? v : null;
}
function open(kind, i, resume) {
  const B = BOARDS[kind]; i = ((i % B.boards.length) + B.boards.length) % B.boards.length;
  const first = [...B.boards[i]].map(Number), peers = lay(B.n, B.bw, B.bh);
  G = { kind, i, n: B.n, bw: B.bw, bh: B.bh, first, peers, answer: solve(first, peers, B.n), now: first.slice(), marks: first.map(() => 0), back: [], helps: 0 };
  const w = resume && kept.going[kind];
  if (w && w.i === i && w.now && w.now.length === first.length) { G.now = w.now.map((d, c) => first[c] || (d >= 0 && d <= B.n ? d : 0)); G.marks = w.marks || G.marks; G.helps = w.helps || 0; }
  picked = -1; armed = 0; maybe = false; doubt = -1; build(); save();
  $("start").hidden = true; $("won").hidden = true; play.hidden = false; scrollTo(0, 0); fit(); paint();
  say(kind === "easy" && !kept.done.easy.length ? "Drag a goat from the herd into an empty spot." : "One of each goat in every row, column and pen.");
}
const save = () => { kept.going[G.kind] = { i: G.i, now: G.now, marks: G.marks, helps: G.helps }; keep(); };
const clashes = () => { const s = new Set(); G.now.forEach((d, c) => { if (d) for (const p of G.peers[c]) if (G.now[p] === d) s.add(c); }); return s; };
const solved = () => !G.now.includes(0) && !clashes().size;
function nextFree(kind, from) {   // the next puzzle not finished yet, or simply the next one when all are
  const N = BOARDS[kind].boards.length, done = new Set(kept.done[kind]);
  for (let k = 1; k <= N; k++) if (!done.has((from + k) % N)) return (from + k) % N;
  return (from + 1) % N;
}

// ---------- moves ----------
let helping = 0;
// Every change goes through here: spots is { spot: goat or 0 }. Returns false when nothing changed.
function change(spots, landed) {
  const list = Object.entries(spots).filter(([c, d]) => !G.first[c] && G.now[c] !== d); if (!list.length) return false;
  const before = clashes();
  remember(); if (G.back.length > 300) G.back.shift();
  for (const [c, d] of list) { G.now[c] = d; if (d) { G.marks[c] = 0; for (const p of G.peers[c]) G.marks[p] &= ~(1 << d); } if (+c === doubt) doubt = -1; }
  G.helps += helping; save(); paint();
  const bad = clashes(), fresh = [...bad].filter(c => !before.has(c) || +landed === c || list.some(([k]) => +k === c));
  if (landed >= 0 && G.now[landed]) {
    pulse(landed, "land"); puff(landed);
    if (bad.has(landed)) {
      const d = G.now[landed], twins = G.peers[landed].filter(p => G.now[p] === d);
      setTimeout(() => { [landed, ...twins].forEach(c => pulse(c, "butt")); feel("bonk"); }, calm.matches ? 0 : 210);
      const same = f => twins.some(t => f(t) === f(landed)), where = same(c => Math.floor(c / G.n)) ? "row" : same(c => c % G.n) ? "column" : "pen";
      say(`Two ${called(d)}s in one ${where}! They butt heads.`);
    } else { near(landed).forEach(c => pulse(c, "nudge")); meet(G.now[landed]); }
  } else if (!bad.size) say("");
  if (solved()) finish();
  return true;
}
const remember = () => { G.back.push([G.now.slice(), G.marks.slice(), G.helps]); };
const called = d => GOATS[d].proper ? GOATS[d].name : GOATS[d].name.toLowerCase();
const near = c => [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([x, y]) => [c % G.n + x, Math.floor(c / G.n) + y]).filter(([x, y]) => x >= 0 && y >= 0 && x < G.n && y < G.n).map(([x, y]) => y * G.n + x).filter(k => G.now[k]);
function meet(d) {   // a goat's line, the first time you place that goat
  if (kept.met.includes(d)) return say("");
  kept.met.push(d); keep(); say(`${GOATS[d].name}. ${GOATS[d].say}`);
}
function put(c, d) {   // by tap or key
  if (G.first[c]) return stuck(c);
  if (maybe && !G.now[c]) { remember(); G.marks[c] ^= 1 << d; save(); paint(); feel("tick"); return; }
  const off = G.now[c] === d; if (change({ [c]: off ? 0 : d }, off ? -1 : c)) feel(off ? "back" : "drop", d);
}
function move(from, to) {   // drag from one spot to another; two goats change places
  if (G.first[to]) { stuck(to); return false; }
  const d = G.now[from]; return change({ [from]: G.now[to], [to]: d }, to);
}
function stuck(c) { pulse(c, "no"); feel("no"); say("That goat was here first. It won't budge."); }
function undo() { const b = G.back.pop(); if (!b) return; [G.now, G.marks, G.helps] = b; doubt = -1; save(); paint(); feel("tick"); say(""); }
function restart() { if (G.now.every((d, c) => d === G.first[c]) && !G.marks.some(Boolean)) return; remember(); G.now = G.first.slice(); G.marks = G.first.map(() => 0); picked = -1; armed = 0; doubt = -1; save(); paint(); feel("back"); say("Everyone out. Undo brings them back."); }
function help() {   // first a goat in the wrong spot, otherwise one goat put right
  const wrong = [picked, ...G.now.keys()].find(c => c >= 0 && G.now[c] && G.now[c] !== G.answer[c]);
  if (wrong !== undefined) { doubt = wrong; picked = -1; paint(); pulse(wrong, "no"); feel("no"); say("The shepherd points: that goat is in the wrong spot."); return; }
  let c = picked >= 0 && !G.now[picked] ? picked : -1;
  if (c < 0) { let few = 99; G.now.forEach((d, k) => { if (!d) { const f = free(G.now, k, G.peers, G.n).length; if (f < few) { few = f; c = k; } } }); }
  if (c < 0) return;
  const d = G.answer[c]; helping = 1; const done = change({ [c]: d }, c); helping = 0; if (done) { feel("drop", d); if (!solved()) say(`The shepherd leads in a ${called(d)}.`); }
}
function finish() {
  const done = kept.done[G.kind]; if (!done.includes(G.i)) done.push(G.i); delete kept.going[G.kind]; keep();
  picked = -1; armed = 0; paint(); say("All home!");
  board.querySelectorAll(".spot").forEach((el, c) => { el.style.setProperty("--d", (c % G.n + Math.floor(c / G.n)) * 45); el.classList.add("cheer"); });
  feel("win"); const here = G;
  setTimeout(() => {
    if (G !== here || !solved() || play.hidden) return;
    $("parade").innerHTML = [...Array(G.n)].map((_, k) => `<i>${goat(k + 1)}</i>`).join("");
    $("wonText").textContent = `${NAME[G.kind]} puzzle ${G.i + 1} is done${G.helps ? `, with ${G.helps === 1 ? "one goat" : G.helps + " goats"} led in by the shepherd` : " with no help"}. ${done.length} of ${BOARDS[G.kind].boards.length} finished.`;
    $("wonUp").hidden = G.kind === "hard"; $("won").hidden = false; $("wonNext").focus();
  }, calm.matches ? 300 : 1700);
}

// ---------- drawing ----------
function goat(d, down) {
  const K = GOATS[d], fell = down && K.down, [x, y, w, r] = fell ? K.down : K.at;
  return `<span class="goat"><img src="art/clean/sudoku-${fell ? "faint" : "goat"}-${d}.png" alt="" draggable="false">` +
    `<svg viewBox="0 0 100 86" style="left:${x}%;top:${y}%;width:${w}%;--r:${r}deg"><path d="M8 6Q50-3 92 6L97 72 86 82 74 73 62 83 50 74 38 83 26 73 14 82 3 72Z" fill="${K.cloth}" stroke="#2b1507" stroke-width="6" stroke-linejoin="round"/>` +
    `<text x="50" y="64" fill="${K.num}">${d}</text></svg></span>`;
}
let X = [], S = 40, cells = [];   // where each column (and row) starts, and one spot's side
function build() {
  const { n, bw, bh } = G; board.innerHTML = "";
  for (let y = 0; y < n; y += bh) for (let x = 0; x < n; x += bw) { const p = document.createElement("div"); p.className = "pen"; p.dataset.x = x; p.dataset.y = y; board.append(p); }
  cells = G.first.map((d, c) => { const b = document.createElement("button"); b.type = "button"; b.className = "spot" + (d ? " set" : ""); b.dataset.c = c; board.append(b); return b; });
  for (let y = bh; y < n; y += bh) for (let x = 0; x <= n; x += bw) { const p = document.createElement("div"); p.className = "post"; p.dataset.x = x; p.dataset.y = y; board.append(p); }
  for (let x = bw; x < n; x += bw) for (const y of [0, n]) { const p = document.createElement("div"); p.className = "post"; p.dataset.x = x; p.dataset.y = y; board.append(p); }
  herd.innerHTML = "";
  for (let d = 1; d <= n; d++) { const b = document.createElement("button"); b.type = "button"; b.className = "goatkey"; b.dataset.d = d; b.innerHTML = goat(d) + "<small></small>"; herd.append(b); }
  $("title").textContent = `${NAME[G.kind]} ${G.i + 1}`;
}
function fit() {
  if (play.hidden || !G) return;
  const cs = getComputedStyle(play), px = v => parseFloat(v) || 0;
  const W = play.clientWidth - px(cs.paddingLeft) - px(cs.paddingRight), H = play.clientHeight - px(cs.paddingTop) - px(cs.paddingBottom);
  const { n, bw, bh } = G, wide = W > H * 1.12, gx = n / bw - 1, gy = n / bh - 1, snug = n > 6 && Math.min(W, H) < 440, thin = snug ? 1 : 2, rail = snug ? 5 : n > 6 ? 6 : 8, edge = snug ? 5 : Math.min(W, H) < 600 ? 9 : 16;
  play.classList.toggle("wide", wide);
  const over = g => 2 * (edge + 3) + thin * (n - 1 - g) + rail * g;   // everything across the board that isn't a spot
  let cols, kw, kh, room;
  if (wide) {
    const side = Math.max(236, Math.min(380, W * .42)); room = Math.min(H - (snug ? 6 : 14), W - side - 34);
    play.style.setProperty("--gap", H < 420 ? "4px" : "10px");
    cols = n === 4 ? 2 : 3; const rows = Math.ceil(n / cols), left = Math.min(H, 720) - (H < 420 ? 152 : 200);
    kw = Math.min(112, Math.floor((side - 5 * (cols - 1)) / cols)); kh = Math.max(40, Math.min(100, Math.floor((left - 5 * (rows - 1)) / rows)));
    for (const id of ["top", "say", "tools"]) $(id).style.width = side + "px";
  } else {
    play.style.setProperty("--gap", H < 700 ? "5px" : "10px");
    const w = Math.min(W - (snug ? 4 : 10), 640), fixed = 40 + 38 + 40 + 6 * (H < 700 ? 5 : 10)   // buttons, words, buttons, and the gaps between
     ;
    const two = { cols: Math.ceil(n / 2), rows: 2 }, one = { cols: n, rows: 1 };
    const tryIt = o => { const w1 = Math.min(o.rows > 1 ? 92 : 104, Math.floor((w - 5 * (o.cols - 1)) / o.cols)), h1 = Math.min(w1, o.rows > 1 ? 66 : 92); return { ...o, kw: w1, kh: h1, room: Math.min(w, H - fixed - 4 - o.rows * h1 - 5 * (o.rows - 1)) }; };
    const a = tryIt(one), b = tryIt(two), k = n > 6 && b.room > a.room * .94 ? b : a; ({ cols, kw, kh, room } = k);
    for (const id of ["top", "say", "tools"]) $(id).style.width = w + "px";
  }
  room = Math.min(room, n === 4 ? 520 : 760);
  const spare = wide ? Math.min(H, 760) - (kh + 5) * Math.ceil(n / cols) - 190 : 0; play.classList.toggle("tall", spare > 130); $("god").style.height = Math.min(230, spare - 10) + "px";
  S = Math.max(20, Math.floor(Math.min((room - over(gx)), (room - over(gy))) / n));
  const at = (k, b) => edge + k * S + (k - Math.floor(k / b)) * thin + Math.floor(k / b) * rail;
  X = { x: [...Array(n)].map((_, k) => at(k, bw)), y: [...Array(n)].map((_, k) => at(k, bh)) };
  const w = X.x[n - 1] + S + edge, h = X.y[n - 1] + S + edge;
  play.style.setProperty("--s", S + "px"); play.style.setProperty("--kw", kw + "px"); play.style.setProperty("--kh", kh + "px");
  board.style.width = w + 6 + "px"; board.style.height = h + 6 + "px"; herd.style.gridTemplateColumns = `repeat(${cols},${kw}px)`;
  cells.forEach((el, c) => { el.style.left = X.x[c % n] + "px"; el.style.top = X.y[Math.floor(c / n)] + "px"; });
  board.querySelectorAll(".pen").forEach(p => { const x = +p.dataset.x, y = +p.dataset.y; Object.assign(p.style, { left: X.x[x] + "px", top: X.y[y] + "px", width: X.x[x + bw - 1] + S - X.x[x] + "px", height: X.y[y + bh - 1] + S - X.y[y] + "px" }); });
  const mid = (a, k) => k === 0 ? edge / 2 : k === n ? a[n - 1] + S + edge / 2 : (a[k - 1] + S + a[k]) / 2;
  board.querySelectorAll(".post").forEach(p => { p.style.left = mid(X.x, +p.dataset.x) + "px"; p.style.top = mid(X.y, +p.dataset.y) + "px"; });
}
function paint() {
  const bad = clashes(), { n } = G, look = drag && drag.on ? drag.d : armed || (picked >= 0 ? G.now[picked] : 0), aim = drag && drag.on ? drag.to : -1;
  const from = aim >= 0 ? aim : picked, lines = new Set(from >= 0 ? G.peers[from] : []);
  cells.forEach((el, c) => {
    const d = G.now[c], down = bad.has(c), key = d ? d + (down ? "x" : "") : "m" + G.marks[c];
    if (el.dataset.k !== key) { el.dataset.k = key; el.innerHTML = d ? goat(d, down) : G.marks[c] ? `<span class="marks">${[...Array(n)].map((_, k) => G.marks[c] & (1 << (k + 1)) ? `<i style="background:${GOATS[k + 1].cloth};color:${GOATS[k + 1].num}">${k + 1}</i>` : "<i></i>").join("")}</span>` : ""; }
    const on = (k, v) => el.classList.toggle(k, !!v);
    on("bad", down); on("twin", look && d === look && !down); on("line", lines.has(c)); on("pick", c === picked && aim < 0); on("aim", c === aim); on("doubt", c === doubt);
    on("lifted", drag && drag.on && drag.from === c); on("cheer", false);
    el.setAttribute("aria-label", `Row ${Math.floor(c / n) + 1}, column ${c % n + 1}: ${d ? d + ", " + GOATS[d].name + (G.first[c] ? ", stays put" : "") + (down ? ", butting heads" : "") : "empty"}`);
  });
  [...herd.children].forEach(b => {
    const d = +b.dataset.d, left = n - G.now.filter(v => v === d).length;
    b.classList.toggle("on", armed === d); b.classList.toggle("out", left <= 0); b.setAttribute("aria-pressed", armed === d);
    b.lastChild.textContent = left > 0 ? "×" + left : "✓"; b.setAttribute("aria-label", `${d}, ${GOATS[d].name}, ${Math.max(0, left)} left to place`);
  });
  $("undo").disabled = !G.back.length; $("maybe").setAttribute("aria-pressed", maybe);
}
const say = t => { $("say").textContent = t; };
function pulse(c, k) { const el = cells[c]; if (!el) return; el.classList.remove("land", "nudge", "butt", "no"); void el.offsetWidth; el.classList.add(k); setTimeout(() => el.classList.remove(k), 560); }
function puff(c) {
  if (calm.matches) return; const p = document.createElement("div"); p.className = "puff"; p.style.left = cells[c].style.left; p.style.top = cells[c].style.top;
  p.innerHTML = [-75, -40, 40, 75].map((a, k) => `<i style="--x:${a * 2.2}%;--y:${k % 3 ? -110 : -40}%"></i>`).join(""); board.append(p); setTimeout(() => p.remove(), 450);
}

// ---------- the feel: a buzz where the phone allows it, and always sound and motion ----------
// iPhones give web pages no vibration (Vibration API: no iPhone Safari up to 27.3, caniuse, Dec 27), so there the feel is the goat's
// swing, the pull toward a spot, the squash when it lands, and these sounds. Android phones also buzz.
let ac = null, ear = null;
const wakeSound = () => { if (!kept.sound) return; try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); ear = ac.createDynamicsCompressor(); ear.connect(ac.destination); }   // several goats at once stay gentle
    if (ac.state !== "running") ac.resume().catch(() => {}); } catch (_) { ac = null; } };
function tone(type, f0, f1, len, vol, at = 0) {
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(ear); o.start(t); o.stop(t + len + .02);
}
function bleat(d, len = .3, at = 0, vol = .16) {   // "meh-eh-eh": a buzzy note with a fast wobble; each goat has its own pitch
  const t = ac.currentTime + at, f = 430 - d * 24, o = ac.createOscillator(), w = ac.createOscillator(), wg = ac.createGain(), p = ac.createBiquadFilter(), g = ac.createGain();
  o.type = "sawtooth"; o.frequency.setValueAtTime(f * .92, t); o.frequency.linearRampToValueAtTime(f, t + .05); o.frequency.linearRampToValueAtTime(f * .8, t + len);
  w.frequency.value = 17; wg.gain.value = f * .09; w.connect(wg).connect(o.frequency); p.type = "bandpass"; p.frequency.value = 1150; p.Q.value = 1.1;
  g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(vol, t + .03); g.gain.setValueAtTime(vol, t + len * .6); g.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(p).connect(g).connect(ear); o.start(t); w.start(t); o.stop(t + len + .02); w.stop(t + len + .02);
}
const BUZZ = { lift: 14, tick: 5, drop: [22], back: 10, no: [12, 40, 12], bonk: [35, 45, 35], win: [25, 60, 25, 60, 70] };
function feel(what, d) {
  try { if (navigator.vibrate) navigator.vibrate(BUZZ[what]); } catch (_) { /* no buzz here */ }
  if (!kept.sound || !ac) return;
  try {
    if (what === "lift") bleat(d, .24);
    if (what === "tick") tone("triangle", 900, 620, .035, .10);
    if (what === "drop") { tone("sine", 190, 62, .15, .5); tone("square", 120, 60, .04, .05); tone("triangle", 1300, 500, .03, .08, .02); }
    if (what === "back") tone("sine", 420, 210, .16, .16);
    if (what === "no") { tone("triangle", 200, 160, .09, .2); tone("triangle", 170, 130, .12, .2, .12); }
    if (what === "bonk") { tone("square", 260, 90, .1, .16); tone("sine", 150, 60, .2, .5); bleat(9, .22, .12); bleat(3, .26, .2); }
    if (what === "win") for (let k = 0; k < G.n; k++) bleat(G.n - k, .3, k * .11, .13);
  } catch (_) { /* no sound here */ }
}

// ---------- dragging and tapping ----------
let drag = null, raf = 0;   // { id, d, from (spot or -1), key, x0, y0, on, x, y (finger), px, py, vx, vy (goat), to, lift }
const spotAt = (x, y) => {   // the spot under a point on the board, forgiving of the rails between
  const r = board.getBoundingClientRect(), bx = x - r.left - 3, by = y - r.top - 3, near = (a, v) => { let k = -1, best = S * .72; a.forEach((s, i) => { const d = Math.abs(s + S / 2 - v); if (d < best) { best = d; k = i; } }); return k; };
  const cx = near(X.x, bx), cy = near(X.y, by); return cx < 0 || cy < 0 ? -1 : cy * G.n + cx;
};
const middle = c => { const r = board.getBoundingClientRect(); return [r.left + 3 + X.x[c % G.n] + S / 2, r.top + 3 + X.y[Math.floor(c / G.n)] + S / 2]; };
play.addEventListener("pointerdown", e => {
  if (drag || (e.pointerType === "mouse" && e.button)) return;
  const el = e.target.closest && e.target.closest(".spot,.goatkey"); if (!el) return;
  wakeSound(); const c = el.dataset.c === undefined ? -1 : +el.dataset.c, d = c < 0 ? +el.dataset.d : G.now[c];
  drag = { id: e.pointerId, d, from: c, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, on: false, to: -1, lift: e.pointerType === "mouse" ? 0 : Math.max(26, S * .55), slack: e.pointerType === "mouse" ? 4 : 8 };
  try { play.setPointerCapture(e.pointerId); } catch (_) { /* already gone */ }
});
play.addEventListener("pointermove", e => {
  if (!drag || e.pointerId !== drag.id) return; drag.x = e.clientX; drag.y = e.clientY;
  if (!drag.on) {
    if (!drag.d || drag.dead || Math.hypot(drag.x - drag.x0, drag.y - drag.y0) < drag.slack) return;
    if (drag.from >= 0 && G.first[drag.from]) { drag.dead = true; stuck(drag.from); return; }
    lift();
  }
  aim();
});
function lift() {
  const s = Math.max(S * 1.35, 62); drag.on = true; drag.px = drag.x0; drag.py = drag.y0; drag.vx = drag.vy = drag.lean = 0; armed = 0; picked = -1;
  fly.style.width = s + "px"; fly.innerHTML = goat(drag.d); fly.hidden = false; drag.half = s / 2; feel("lift", drag.d); say(""); paint(); cancelAnimationFrame(raf); swing();
}
function aim() {
  const y = drag.y - drag.lift; let c = spotAt(drag.x, y); if (c >= 0 && G.first[c]) c = -1;
  if (c !== drag.to) { drag.to = c; if (c >= 0) feel("tick"); paint(); }
}
function swing() {   // the goat hangs from the finger on a spring, leans as it swings, and is pulled toward the spot it's over
  if (!drag || !drag.on) return;
  let tx = drag.x, ty = drag.y - drag.lift; if (drag.to >= 0) { const [mx, my] = middle(drag.to); tx += (mx - tx) * .45; ty += (my - ty) * .45; }
  if (calm.matches) { drag.px = tx; drag.py = ty; } else { drag.vx = (drag.vx + (tx - drag.px) * .22) * .66; drag.vy = (drag.vy + (ty - drag.py) * .22) * .66; drag.px += drag.vx; drag.py += drag.vy; }
  drag.lean += (Math.max(-24, Math.min(24, drag.vx * 1.5)) - drag.lean) * .3; place(drag.px, drag.py, drag.lean, 1); raf = requestAnimationFrame(swing);
}
const place = (x, y, r, k) => { fly.style.transform = `translate(${x - fly.offsetWidth / 2}px,${y - fly.offsetWidth / 2}px) rotate(${r}deg) scale(${k})`; };
function glide(x0, y0, x1, y1, k1, after) {   // the last short hop into a spot or back to the herd
  cancelAnimationFrame(raf); if (calm.matches || !window.requestAnimationFrame) { fly.hidden = true; after(); return; }
  const t0 = performance.now(), len = Math.min(170, 60 + Math.hypot(x1 - x0, y1 - y0) * .35);
  const step = t => { const u = Math.min(1, Math.max(0, (t - t0) / len)), q = u * u * (3 - 2 * u); place(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, 0, 1 + (k1 - 1) * q); if (u < 1) raf = requestAnimationFrame(step); else { fly.hidden = true; after(); } };
  raf = requestAnimationFrame(step);
}
function letGo(e, cancelled) {
  if (!drag || e.pointerId !== drag.id) return; const D = drag; wakeSound();
  if (!D.on) { drag = null; if (!cancelled && !D.dead) tap(D); return; }
  D.x = e.clientX || D.x; D.y = e.clientY || D.y; if (!cancelled) aim(); const to = cancelled ? -1 : D.to, over = cancelled ? -1 : spotAt(D.x, D.y - D.lift); drag = null; cancelAnimationFrame(raf);
  const small = S * 1.1 / Math.max(1, fly.offsetWidth);
  // The move counts at once; the picture catches up. So a quick next move never waits on the last one.
  if (to >= 0 && to !== D.from) {
    if (D.from >= 0 ? move(D.from, to) : change({ [to]: D.d }, to)) feel("drop", D.d); else { paint(); feel("tick"); }
    fly.hidden = true; return;
  }
  paint();
  if (to === D.from && to >= 0) { fly.hidden = true; pulse(to, "land"); feel("drop", D.d); return; }
  if (over >= 0 && G.first[over]) stuck(over);
  else if (D.from >= 0 && !cancelled) { change({ [D.from]: 0 }, -1); feel("back"); say("Back to the herd."); }
  else feel("back");
  const back = D.from >= 0 && G.now[D.from] ? middle(D.from) : (r => [r.left + r.width / 2, r.top + r.height / 2])(herd.children[D.d - 1].getBoundingClientRect());
  glide(D.px, D.py, back[0], back[1], small, () => {});
}
play.addEventListener("pointerup", e => letGo(e, false)); play.addEventListener("pointercancel", e => letGo(e, true));
play.addEventListener("contextmenu", e => { if (e.target.closest(".spot,.goatkey")) e.preventDefault(); });
play.addEventListener("dragstart", e => e.preventDefault());
document.addEventListener("touchmove", e => { if (drag) e.preventDefault(); }, { passive: false });
function tap(D) {
  if (D.from < 0) {   // a goat in the herd
    if (picked >= 0 && !G.first[picked]) put(picked, D.d);
    else { armed = armed === D.d ? 0 : D.d; picked = -1; paint(); if (armed) { feel("lift", D.d); say(`${armed}, the ${called(armed)}. Now tap a spot.`); } else say(""); }
  } else if (armed && !G.first[D.from]) put(D.from, armed);
  else { armed = 0; picked = picked === D.from ? -1 : D.from; paint(); if (picked >= 0) { feel("tick"); say(G.now[picked] ? "" : "Now tap a goat."); } }
}
// keyboard and screen readers: Enter on a spot or goat is a tap; arrows move, numbers fill, Backspace empties
play.addEventListener("click", e => { if (e.detail) return; const el = e.target.closest(".spot,.goatkey"); if (el) tap({ from: el.dataset.c === undefined ? -1 : +el.dataset.c, d: +el.dataset.d }); });
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && !$("boards").hidden) { boards(false); return; }
  if (play.hidden || !$("won").hidden || !$("boards").hidden || drag || e.altKey) return; const k = e.key;
  if (e.ctrlKey || e.metaKey) { if (k.toLowerCase() === "z") { e.preventDefault(); undo(); } return; }
  const go = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
  if (go) { e.preventDefault(); const c = picked < 0 ? 0 : picked, n = G.n; picked = picked < 0 ? 0 : (Math.floor(c / n) + go[1] + n) % n * n + (c % n + go[0] + n) % n; armed = 0; paint(); cells[picked].focus(); }
  else if (/^[1-9]$/.test(k) && +k <= G.n && picked >= 0) { wakeSound(); put(picked, +k); }
  else if ((k === "Backspace" || k === "Delete" || k === "0") && picked >= 0 && !G.first[picked]) { e.preventDefault(); if (change({ [picked]: 0 }, -1)) feel("back"); }
  else if (k === "Escape") { picked = -1; armed = 0; paint(); }
});

// ---------- buttons and the start page ----------
const NOTE = { easy: "4 goats, 16 spots", medium: "6 goats, 36 spots", hard: "9 goats, 81 spots" };
function home() {
  if (G) { cancelAnimationFrame(raf); drag = null; fly.hidden = true; } play.hidden = true; $("won").hidden = true; $("start").hidden = false;
  $("levels").innerHTML = KINDS.map(k => {
    const w = kept.going[k], d = kept.done[k].length, N = BOARDS[k].boards.length, moved = w && [...BOARDS[k].boards[w.i]].some((g, c) => w.now[c] !== +g);
    return `<button type="button" data-kind="${k}"><div class="g">${[...Array(Math.min(4, BOARDS[k].n))].map((_, j) => `<i>${goat({ easy: 1, medium: 3, hard: 6 }[k] + j)}</i>`).join("")}</div><b>${NAME[k]}</b><span>${NOTE[k]}</span><span>${N} puzzles${d ? `, ${d} done` : ""}</span><span class="go">${moved ? "Carry on" : "Play"}</span></button>`;
  }).join("");
}
$("levels").addEventListener("click", e => { const b = e.target.closest("[data-kind]"); if (!b) return; wakeSound(); const k = b.dataset.kind, w = kept.going[k]; open(k, w ? w.i : nextFree(k, -1), true); });
$("lineup").innerHTML = GOATS.slice(1).map((_, k) => `<i>${goat(k + 1)}</i>`).join("");
const soundName = () => { $("sound").textContent = kept.sound ? "Sound on" : "Muted"; $("sound").setAttribute("aria-pressed", !kept.sound); };
$("sound").onclick = () => { kept.sound = !kept.sound; keep(); soundName(); if (kept.sound) { wakeSound(); feel("lift", 1); } };
$("back").onclick = home; $("undo").onclick = undo; $("help").onclick = () => { wakeSound(); help(); }; $("again").onclick = restart;
$("maybe").onclick = () => { maybe = !maybe; paint(); say(maybe ? "Maybe is on: tap a spot, then tap numbers to pencil in." : ""); };
$("next").onclick = () => open(G.kind, nextFree(G.kind, G.i)); $("wonNext").onclick = () => open(G.kind, nextFree(G.kind, G.i));
$("wonUp").onclick = () => { const k = KINDS[KINDS.indexOf(G.kind) + 1], w = kept.going[k]; open(k, w ? w.i : nextFree(k, -1), true); }; $("wonBack").onclick = home;
addEventListener("resize", fit); if (window.ResizeObserver) { const ro = new ResizeObserver(fit); ro.observe(play); }
soundName(); wear(kept.look); home();
// on a test page, a new version reloads the page: go straight back to the puzzle that was open
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) { hot.snapshot(() => ({ kind: play.hidden || !$("won").hidden ? "" : G.kind })); const again = d => { if (d && kept.going[d.kind]) open(d.kind, kept.going[d.kind].i, true); }; if (hot.ready) hot.ready(again); else again(hot.data); }
}
