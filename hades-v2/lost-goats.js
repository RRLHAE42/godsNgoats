// ============================================================
//  THE GOATS HADES KEEPS (Dec 28). Goats that ate a pomegranate in Persephone's garden wander his map for good.
//  Kelly: "they turn into the little skeleton goats and run off the map, and so they end up in Hades level." "And so those skeleton
//   goats then belong to King Hades now. You can't save them, they just wander his map."
//  They are not part of the herd: they can't be led, penned, scared, eaten or counted, and nothing stops for them.
//  AI assumptions: the count is every goat lost in Persephone on this device (localStorage gngHadesGoats; the link from Persephone
//   carries it too), and at most eight are shown. Nobody lost, or Persephone never played here: none wander.
//   So they never look like your own goats in Hades' ten skeleton seconds: these are see-through, float in green underworld fire
//   and wear a little crown (they're the King's). Walk into one and it says "his now".
//  Loads between god.js and ../v2/engine.js, and only adds to window.GOD. Take the script tag out and Hades plays as before.
// ============================================================
(() => {
  const G = window.GOD, KEY = "gngHadesGoats", SHOW = 8; let E = null, lost = [], t = 0, saidT = 0;
  const count = () => { let n = +((/lost[-=](\d+)/.exec((location.search || "") + (location.hash || "")) || [])[1] || 0); for (const s of ["localStorage", "sessionStorage"]) try { n = Math.max(n, +window[s].getItem(KEY) || 0); } catch (_) { /* not kept here */ } return Math.min(99, n); };
  if (window.SPEECH) SPEECH.lines.lost = { who: "storyteller", text: ["That one ate a pomegranate.", "It's the King's goat now."], when: "the first time you come near a goat Hades keeps" };
  const init = G.init, step = G.step, drawables = G.drawables;
  G.init = e => {
    init && init(e); E = e; lost = []; t = 0; const n = Math.min(SHOW, count()), W = E.W, H = E.H, spots = [];
    for (let i = 0; i < W * H; i++) if (E.grid[i] === "floor" && i % W > 8 && !E.push.has(i)) spots.push(i);
    for (let k = 0; k < n && spots.length; k++) {   // spread down the whole map
      const i = spots.sort((a, b) => a % W - b % W)[Math.min(spots.length - 1, Math.floor((k + .5) / n * spots.length))], x = i % W, y = (i / W) | 0;
      const g = { x: x + .5, y: y + .5, tx: x, ty: y, px: -1, py: -1, face: 1, n: k }; g.home = E.homeAround(g, 9); E.pickStep(g, g.home); lost.push(g);
    }
  };
  G.step = dt => {
    step && step(dt); t += dt; saidT -= dt;
    for (const g of lost) {
      const x = g.x; E.stroll(g, .8 + (g.n % 3) * .15, dt, g.home); if (Math.abs(g.x - x) > 1e-4) g.face = Math.sign(g.x - x);
      const d = E.dist(g, E.hero); if (d < 3) E.speak("lost", null);
      if (d < .7 && saidT <= 0) { saidT = 3; E.pop(g.x, g.y, "his now"); }
    }
  };
  G.drawables = () => [...(drawables ? drawables() : []), ...lost.map(g => ({ y: g.y - .02, d: () => draw(g) }))];
  function draw(g) {
    const { ctx, T } = E, x = g.x * T, foot = (g.y + .3) * T, lift = (.12 + Math.sin(t * 2.2 + g.n) * .05) * T, h = T * .82;
    ctx.save(); const cyy = foot - lift - h * .45, gl = ctx.createRadialGradient(x, cyy, T * .1, x, cyy, T * .62); gl.addColorStop(0, 'rgba(70,255,160,.55)'); gl.addColorStop(1, 'rgba(70,255,160,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, cyy, T * .62, 0, 7); ctx.fill();
    for (let k = 0; k < 5; k++) { const p = (t * .9 + k / 5 + g.n * .13) % 1, fx = x + (k - 2) * T * .13; ctx.globalAlpha = (1 - p) * .75; ctx.fillStyle = k % 2 ? "#7dffb2" : "#2fd58a"; ctx.beginPath(); ctx.ellipse(fx, foot - p * T * .42, T * .1 * (1 - p * .6), T * .2 * (1 - p * .5), 0, 0, 7); ctx.fill(); }
    ctx.globalAlpha = .72; E.drawFeet(E.sprite("boneWalk", t + g.n), x, foot - lift, h, g.face < 0);
    ctx.globalAlpha = 1; const cx = x + g.face * T * .17, cy = foot - lift - h * 1.02, c = T * .13; ctx.fillStyle = "#f2c230"; ctx.strokeStyle = "#0b0805"; ctx.lineWidth = Math.max(1.2, T / 34); ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(cx - c, cy + c * .6); ctx.lineTo(cx - c * 1.1, cy - c * .7); ctx.lineTo(cx - c * .45, cy); ctx.lineTo(cx, cy - c); ctx.lineTo(cx + c * .45, cy); ctx.lineTo(cx + c * 1.1, cy - c * .7); ctx.lineTo(cx + c, cy + c * .6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  window.LOST = { get goats() { return lost; }, count };
})();
