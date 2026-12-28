// ============================================================
//  PAN, version 2: this level's own rules, for the shared version 2 engine (../v2/engine.js reads window.GOD).
//  Built from Figma "Greece", pages "Pan · Maze, version 2" (A to E) and "Pan · Pieces".
//  Kelly's rules (Dec 23, her words), kept from the Pan level: "Pan shows up and plays his music... The satyr also shows up
//   and she does a little dance, and the goats follow her... they don't kill them. They just steal them for a count of like
//   6 seconds, and then the goats scatter."
//  Kelly (Dec 28, by voice): "you should be able to walk past monsters. So like bouncing off the siren's really annoying. I
//   should be able to walk past her, but the goats can't." So Pan and the satyr never block or push the shepherd; walk right
//   through them. Goats that step into their circles are still caught.
//  The design's (AI assumptions, not said yes to yet): "Dance, on the clock": 35 s of quiet, then 25 s of dance, round and
//  round. When the quiet runs out the view slides to Pan wherever you are (the clock and the goats wait) and he calls
//  "Everybody! From the top!". When the dance starts every goat dances on the spot for 3 seconds; after that the herd moves
//  1.5 times as fast, and mud turns into a dance floor that speeds everyone up (1.5 times). Pan and the satyr still take any
//  goat that steps into their circles. At the last note goats in mid skip fall over in a heap, get up, and it all goes round
//  again. Both circles 1.6 squares. The one stop is the first time you meet the satyr.
//  AI assumptions of this build: Pan and the satyr stroll a few squares around where they start (version 1's range 6); a
//  caught goat follows in their footsteps, and when its count runs out it scatters for up to 4 s, like version 1, and then
//  can't be caught again for a moment (1.5 s) so it doesn't bounce straight back; a small count shows over a caught goat; the
//  satyr catches goats only once you've met her (the one stop), as Cerberus does in Hades version 2; the heap lasts 1 s and
//  the heaped goats stay in your herd; the herd's 1.5 times is the goats' own catch-up, scatter and follow speeds (the
//  shepherd's pace is his own, except on the dance floor); the scene lasts 2.8 s; the honey pot is Kelly's honey jar made for
//  Circe (Dec 28); the pipe and stamp sounds.
// ============================================================
window.GOD = (() => {
  let E = null, L = null, pan = null, satyr = null, thieves = [], scene = null, met = false, jigT = 0, wallArt = [], ponds = [];
  let base = null, stoleOnce = false;
  const dancing = () => E.phaseId === "dance";
  // the dance floor (design: "Mud becomes Dance floor", 1.5 times as fast for everyone, only while the dance is on)
  if (window.TERRAIN && TERRAIN.lanes && !TERRAIN.lanes["dance-floor"]) TERRAIN.lanes["dance-floor"] = { hero: 1.5, herd: 1.5, src: "AI" };

  // every pond on the map, squared to the tiles; its size picks Kelly's art (small 2 x 2, medium 4 x 2, large 6 x 3)
  function findPonds() {
    const seen = new Set(), out = [], W = E.W, H = E.H;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (L.map[y][x] !== "O" || seen.has(y * W + x)) continue;
      let x0 = x, y0 = y, x1 = x, y1 = y; const q = [[x, y]]; seen.add(y * W + x);
      while (q.length) {
        const [a, b] = q.pop(); x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = a + dx, ny = b + dy;
          if (nx >= 0 && ny >= 0 && nx < W && ny < H && L.map[ny][nx] === "O" && !seen.has(ny * W + nx)) { seen.add(ny * W + nx); q.push([nx, ny]); } }
      }
      const w = x1 - x0 + 1, h = y1 - y0 + 1, n = w * h;
      out.push({ x: x0, y: y0, w, h, size: n <= 4 ? "small" : n <= 8 ? "medium" : "large" });
    }
    return out;
  }
  // which of Kelly's pictures stands on each wall square (the design's formula; see assets.js)
  function pickWalls() {
    const W = E.W, H = E.H, A = ASSETS.quiet.walls, pick = (list, x, y) => list[(x * 7 + y * 13 + (x * y) % 5) % list.length];
    wallArt = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = L.map[y][x];
      if (c === "X") wallArt[y * W + x] = { kind: "column", src: pick(A.x, x, y) };
      else if (c === "#") wallArt[y * W + x] = y === 0 || y === H - 1 || x === 0 || x === W - 1 ? { kind: "edge", src: pick(A.edge, x, y) } : { kind: "inside", src: pick(A.inside, x, y) };
    }
  }
  const P = th => L[th.who];
  const tagOf = th => th.who === "pan" ? "♫" : "♪";
  // the herd's speeds (design: "After that the herd moves 1.5 times as fast"); put back when the dance ends
  function herdPace(k) {
    if (!base) base = { goatSpeed: E.TUNE.goatSpeed, scatterSpeed: E.TUNE.scatterSpeed };
    E.TUNE.goatSpeed = base.goatSpeed * k; E.TUNE.scatterSpeed = base.scatterSpeed * k;
  }
  // a goat caught by Pan or the satyr: it follows them for their count (Kelly: "a count of like 6 seconds"), then scatters
  function steal(g, th) {
    const i = E.flock.indexOf(g); if (i >= 0) E.flock.splice(i, 1);
    g.st = "stolen"; g.thief = th; g.t = P(th).hold; g.tMax = P(th).hold; g.fear = 0; g.jig = 0; g.heap = 0;
    E.pop(g.x, g.y, tagOf(th));
  }
  // where a caught goat walks: in the footsteps of whoever caught it, one behind the other
  function footstep(th, n) {
    const back = (n + 1) * .55, tr = th.trail; let acc = 0;
    for (let i = tr.length - 1; i > 0; i--) {
      const a = tr[i], b = tr[i - 1], s = Math.hypot(a.x - b.x, a.y - b.y);
      if (acc + s >= back) { const k = (back - acc) / (s || 1); return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; }
      acc += s;
    }
    return tr[0] || th;
  }

  return {
    letters: { O: "pond", E: "floor", M: "floor" },
    // the app's 8-way pad (Dec 28): a diagonal at a corner beside a pushable wall goes the open way (engine flag; AI assumption)
    diagonalSkipsPush: true,
    next: { href: "../dionysus/", name: "Dionysus" },
    shepFace: ["art/clean/shep-front.png", .25, 0, .5, .5],
    stopShade: "rgba(40,10,40,.38)",
    phases: Lv => [
      { id: "quiet", label: "Quiet", secs: Lv.quiet, bar: "#1d3b18", pill: "#0f240c", flash: "255,235,150" },
      { id: "dance", label: "Dance", secs: Lv.dance, bar: "#243f66", pill: "#13263f", flash: "150,190,255" }
    ],
    parse(c, x, y) {
      if (c === "E") pan = { who: "pan", x: x + .5, y: y + .5, tx: x, ty: y, px: -1, py: -1, trail: [] };
      if (c === "M") satyr = { who: "satyr", x: x + .5, y: y + .5, tx: x, ty: y, px: -1, py: -1, trail: [] };
    },
    init(e) {
      E = e; L = E.L; scene = null; met = false; jigT = 0; stoleOnce = false;
      herdPace(1);
      ponds = findPonds(); pickWalls();
      thieves = [pan, satyr].filter(Boolean);
      for (const th of thieves) { th.home = E.homeAround(th, P(th).range); th.trail = [{ x: th.x, y: th.y }]; E.pickStep(th, th.home); }
      for (const g of E.goats) { g.jig = 0; g.heap = 0; }
    },
    kindOf: t => t === "mud" && E && dancing() ? "dance-floor" : t,
    pushBodies: () => thieves.map(o => ({ x: o.x, y: o.y, r: .32 })),
    god: () => pan,
    afterOpen() { for (const th of thieves) { th.px = -1; th.py = -1; E.pickStep(th, th.home); } },

    // ---------- the halves: quiet, then dance (design page A, "The dance cycle") ----------
    phaseEnd(id) {
      if (id === "quiet" && pan) { scene = { t: 0 }; return true; }   // the view slides to Pan; the clock and the goats wait
      return false;
    },
    phaseStart(id) {
      if (id === "dance") {   // every goat dances on the spot for 3 s, then the herd skips along 1.5 times as fast
        jigT = L.dancing.jig;
        for (const g of E.goats) if (["follow", "idle", "scatter"].includes(g.st)) { g.jig = L.dancing.jig; g.fear = 0; }
        E.speak("dancetime", null);
        E.say("Dance time! Every goat dances on the spot, then skips along double quick. The mud is a dance floor.");
      } else {   // the last note: goats in mid skip fall over in a heap, get up, and it all goes round again
        jigT = 0; herdPace(1);
        let n = 0;
        for (const g of E.goats) { g.jig = 0; if (g.st === "follow") { g.heap = L.dancing.heap; n++; E.pop(g.x, g.y, "oof"); } }
        if (pan) E.speak("five", pan);
        E.say(n ? `The last note. ${n} goat${n === 1 ? "" : "s"} fell over in a heap.` : "The music stops. Quiet again.");
      }
    },
    scene: () => !!scene,
    stepScene(dt) {
      const t0 = scene.t; scene.t += dt;
      if (t0 < .5 && scene.t >= .5) { E.speak("top", pan); E.shake = .2; }
      if (scene.t > 2.8) { scene = null; E.nextPhase(); }
    },
    focus: () => scene && pan ? pan : null,
    barNow: () => scene ? "Dance now" : jigT > 0 ? "Dance!" : "",

    // ---------- every frame of play ----------
    step(dt) {
      if (jigT > 0 && (jigT -= dt) <= 0) { jigT = 0; herdPace(L.dancing.herd); }
      for (const th of thieves) {
        E.stroll(th, P(th).speed, dt, th.home);
        const last = th.trail[th.trail.length - 1];
        if (Math.hypot(last.x - th.x, last.y - th.y) > .08) { th.trail.push({ x: th.x, y: th.y }); if (th.trail.length > 80) th.trail.shift(); }
      }
      // Kelly's rule: any goat in Pan's or the satyr's circle follows them. The pen and shrines keep goats safe. They never
      // block or push the shepherd (Kelly, Dec 28): there is no push on him here at all.
      for (const th of thieves) {
        if (th === satyr && !met) continue;   // AI assumption: the satyr catches goats once you've met her (the one stop)
        let caught = 0;
        for (const g of E.goats) {
          if ((g.st !== "follow" && g.st !== "idle") || g.grace > 0 || E.safeTile(E.tileAt(g.x, g.y))) continue;
          if (E.dist(g, th) >= P(th).radius || !E.canHear(th, g)) continue;
          steal(g, th); caught++;
        }
        if (caught) {
          E.say(th === pan ? `Pan's music is leading ${caught} goat${caught === 1 ? "" : "s"} away! Count to 6, then collect them.` : `The satyr is dancing off with ${caught} goat${caught === 1 ? "" : "s"}! Count to 6, then collect them.`);
          if (th === pan && !stoleOnce) { stoleOnce = true; E.speak("steal", pan); }
        }
      }
      // near the far end, with a goat following you
      if (E.flock.length && E.hero.x > E.W - 8) E.speak("wiggles", E.flock[0]);
    },
    goat(g, dt) {
      if (g.st === "stolen") {
        const th = g.thief, n = E.goats.filter(o => o.st === "stolen" && o.thief === th).indexOf(g);
        const to = footstep(th, n), dx = to.x - g.x, dy = to.y - g.y, d = Math.hypot(dx, dy);
        if (d > .02) { const mv = Math.min(d, E.TUNE.goatSpeed * .6 * dt * E.groundPace(g)); E.goatMove(g, dx / d * mv, dy / d * mv); if (Math.abs(dx) > .02) g.face = Math.sign(dx); }
        if ((g.t -= dt) <= 0) {   // Kelly: "and then the goats scatter"
          g.st = "scatter"; g.spot = E.scatterSpot(g); g.t = 4; g.grace = 4 + 1.5; delete g.thief; E.pop(g.x, g.y, "scatter!");
        }
        return true;
      }
      if (g.heap > 0) { g.heap = Math.max(0, g.heap - dt); g.fear = 0; return true; }   // in a heap at the last note: it stays in your herd
      if (g.jig > 0) {   // dancing on the spot when the dance starts
        g.jig = Math.max(0, g.jig - dt); g.fear = 0;
        if (Math.floor(E.time * 4 + g.id) % 2) g.face = 1; else g.face = -1;
        return true;
      }
      return false;
    },
    // the one stop: the first time you meet the satyr (her circle plus 2 squares of you with no wall between, or her circle
    // plus 1 square of a goat following you; Persephone version 2's rule, AI assumption)
    meet() {
      if (met || !satyr) return null;
      const R = P(satyr).radius, m = (E.dist(satyr, E.hero) < R + 2 && E.canHear(E.hero, satyr)) || E.flock.some(g => E.dist(g, satyr) < R + 1);
      if (!m) return null;
      met = true; return { first: "twirl", at: satyr, rule: "rule" };
    },
    goatArt(g, key) {
      if (g.heap > 0) return "goatFaint";
      if (g.jig > 0) return "goatJig";
      if (g.st === "stolen") return "goatSkip";
      if (dancing() && key === "walk") return "goatSkip";
      return null;
    },

    // ---------- the opening: honey from the wild wood (design page B, screens 1 to 4) ----------
    open: {
      lines: [[0, "premise", 3.6], [3.7, "sniff", 6.5], [6.9, "breed", 10.3], [10.5, "hello", 13.9]],
      at: (id, goats) => id === "sniff" ? goats[0] : id === "hello" ? pan : null,
      food: () => pan ? { x: pan.x + .62, y: pan.y + .22 } : null,
      scent: "rgba(230,170,40,.6)",
      drawFood(f, t) {   // Kelly's honey jar (made for Circe; AI assumption to use it here), with a bee; drawn in code if it's missing
        const ctx = E.ctx, T = E.T, x = f.x * T, y = f.y * T, r = T * .22, jar = E.art(E.assets.honey);
        ctx.save(); ctx.lineWidth = Math.max(1.2, T / 30); ctx.strokeStyle = "#0b0805";
        if (jar) E.drawFit(jar, x - T * .29, y - T * .4, T * .58, T * .62);
        else {
        ctx.fillStyle = "#c98a3a"; ctx.beginPath(); ctx.ellipse(x, y, r, r * 1.05, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#e9b23a"; ctx.beginPath(); ctx.ellipse(x, y - r * .95, r * .78, r * .28, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#f6c94a"; ctx.beginPath(); ctx.moveTo(x - r * .55, y - r * .85); ctx.quadraticCurveTo(x - r * .5, y - r * .2, x - r * .35, y - r * .1 + Math.sin(t * 3) * r * .08); ctx.quadraticCurveTo(x - r * .25, y - r * .4, x - r * .2, y - r * .85); ctx.fill(); }
        ctx.fillStyle = "#fbf6e6"; ctx.font = `700 ${Math.max(8, T * .16)}px Inter, system-ui, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        const bx = x + Math.cos(t * 2.4) * r * 1.6, by = y - r * 1.4 + Math.sin(t * 4.8) * r * .4;
        ctx.fillStyle = "#f2c230"; ctx.beginPath(); ctx.ellipse(bx, by, r * .22, r * .15, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "rgba(251,246,230,.9)"; ctx.beginPath(); ctx.ellipse(bx - r * .05, by - r * .2, r * .12, r * .08, -.5, 0, 7); ctx.fill();
        ctx.restore();
      }
    },
    endCard({ saved, total, all, timeUp }) {
      return {
        img: saved ? "art/pen.png" : "art/clean/goat-faint.png",
        text: all ? "Nobody remembers the steps." : timeUp ? "The clock ran out." : "Just a count."
      };
    },
    // Pan: "Sing-song. A pipe note on each word, going up." The satyr: "On the beat, with a stamp on the last word." (design
    // page D). AI assumption: the notes; her one line has four words, so the fourth is the stamp.
    sound(kind, AC, n) {
      const t0 = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
      if (kind === "pipe") {
        const f = [523, 587, 659, 784, 880, 988, 1047][n % 7];
        o.type = "sine"; o.frequency.setValueAtTime(f * .985, t0); o.frequency.linearRampToValueAtTime(f, t0 + .05);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.13, t0 + .03); g.gain.setValueAtTime(.12, t0 + .14); g.gain.exponentialRampToValueAtTime(.0001, t0 + .26); o.start(t0); o.stop(t0 + .28);
        return true;
      }
      if (kind === "stamp") {
        const last = n % 4 === 3, f = last ? 70 : 150;
        o.type = "triangle"; o.frequency.setValueAtTime(f * 1.6, t0); o.frequency.exponentialRampToValueAtTime(f, t0 + .06);
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(last ? .3 : .14, t0 + .005); g.gain.exponentialRampToValueAtTime(.0001, t0 + (last ? .25 : .1)); o.start(t0); o.stop(t0 + .27);
        return true;
      }
      o.disconnect(); g.disconnect(); return false;
    },

    // ---------- drawing ----------
    drawTiles() {
      const { ctx, T, W, H } = E, A = E.assets, push = E.push, floors = [].concat(A.floor);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, k = push.has(i) ? push.under(i) : E.grid[i], px = x * T, py = y * T;
        const floor = E.art(floors[E.tileHash(x, y) % floors.length]);
        if (floor) ctx.drawImage(floor, px, py, T + .5, T + .5); else { ctx.fillStyle = "#e4c27a"; ctx.fillRect(px, py, T + .5, T + .5); }
        if (k === "mud") {
          const im = E.art(dancing() ? A.danceFloor : A.mud);
          if (im) ctx.drawImage(im, px, py, T + .5, T + .5); else { ctx.fillStyle = "#7a5230"; ctx.fillRect(px, py, T + .5, T + .5); }
        } else if (k === "wall" && !push.has(i)) {
          const w = wallArt[i] || { kind: "inside", src: A.walls.inside[0] }, im = E.art(w.src);
          if (w.kind === "column") { E.shadow(px + T / 2, py + T * .86, T * .42); E.drawFit(im, px - T * .04, py - T * .06, T * 1.08, T * 1.08); }
          else if (im) ctx.drawImage(im, px, py, T + .5, T + .5); else { ctx.fillStyle = w.kind === "edge" ? "#d9a873" : "#3d4a1e"; ctx.fillRect(px, py, T + .5, T + .5); }
        }
      }
      for (const r of ponds) {   // Kelly's ponds, squared to the tiles
        const im = E.art(A.pond[r.size]);
        if (im) E.drawFit(im, r.x * T - T * .06, r.y * T - T * .08, r.w * T + T * .12, r.h * T + T * .16);
        else { E.ctx.fillStyle = "#3c7fae"; E.ctx.fillRect(r.x * T, r.y * T, r.w * T, r.h * T); }
      }
      E.drawKit();
    },
    drawables() { return thieves.map(th => ({ y: th.y, d: () => drawThief(th) })); },
    drawOver() {   // a small count over each caught goat (Kelly: "a count of like 6 seconds"; AI assumption: shown as a number)
      const { ctx, T } = E;
      ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
      for (const g of E.goats) if (g.st === "stolen") {
        const x = g.x * T, y = (g.y - .78) * T, s = String(Math.max(1, Math.ceil(g.t))), th = g.thief;
        ctx.font = `800 ${Math.max(10, T * .28)}px Inter, system-ui, sans-serif`;
        ctx.fillStyle = th && th.who === "pan" ? "#f2c230" : "#e7a3c8"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.5, T / 30);
        ctx.beginPath(); ctx.arc(x, y, T * .2, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#0b0805"; ctx.fillText(s, x, y + T * .01);
      }
      ctx.restore();
    },
    peek: () => ({ pan: pan && { x: pan.x, y: pan.y }, satyr: satyr && { x: satyr.x, y: satyr.y }, met, jigT, scene: scene && { ...scene },
      dancing: dancing(), goatSpeed: E.TUNE.goatSpeed, stolen: E.goats.filter(g => g.st === "stolen").length,
      jig: E.goats.filter(g => g.jig > 0).length, heap: E.goats.filter(g => g.heap > 0).length, ponds, actors: { pan, satyr } })
  };

  function drawThief(th) {
    const { ctx, T } = E, x = th.x * T, y = th.y * T, R = P(th).radius * T, isPan = th.who === "pan", quiet = th === satyr && !met;
    ctx.save();   // the circle: Pan's gold, the satyr's purple (version 1's colors); notes drift round it
    ctx.fillStyle = isPan ? "rgba(230,170,40,0.14)" : quiet ? "rgba(150,80,190,0.06)" : "rgba(150,80,190,0.13)"; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill();
    ctx.setLineDash([T * .22, T * .16]); ctx.lineDashOffset = E.time * T * (isPan ? .8 : -.8);
    ctx.strokeStyle = isPan ? "rgba(160,110,20,0.8)" : quiet ? "rgba(110,50,150,0.35)" : "rgba(110,50,150,0.75)"; ctx.lineWidth = Math.max(2, T / 14);
    ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#1d1b18"; ctx.font = `700 ${T * .36}px Inter, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.globalAlpha = .65;
    for (let i = 0; i < 3; i++) { const a = E.time * (isPan ? .9 : -.9) + i * 2.09, rr = R * (.55 + .3 * ((E.time * .5 + i * .3) % 1)); ctx.fillText(i % 2 ? "♪" : "♫", x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.restore();
    const leading = E.goats.some(g => g.st === "stolen" && g.thief === th), moving = Math.hypot(th.x - (th.lx ?? th.x), th.y - (th.ly ?? th.y)) > .0005;
    const flip = th.x < (th.lx ?? th.x) - .0005; th.lx = th.x; th.ly = th.y;
    const play = E.state === "play";
    let key;
    if (isPan) key = scene ? "pan" : moving && play ? "panWalk" : "pan";
    else key = play && (leading || dancing()) ? "satyrDance" : moving && play ? "satyrWalk" : "satyr";
    E.shadow(x, y + T * .38, T * .38);
    const hop = isPan && scene ? Math.abs(Math.sin(scene.t * 7)) * T * .12 : 0;
    E.drawFeet(E.sprite(key, E.time), x, y + T * .45 - hop, T * 1.5, key === "satyrDance" ? false : flip);
  }
})();
