// PACHAMAMA, version 2 (Andean pack). Kelly's rules: llamas, not goats. "every 20 seconds... randomized. Sometimes it's potatoes and
// sometimes it's rain, and the rain floods the map": falling potatoes stun everyone, water comes up, "full flood, partial flood,
// which you can walk through, and then back to dry". Llamas mow any potato patch they reach. A scared llama spits instead of
// fainting. Amaru "flaps in place, it lays coiled and sleeping, or it slithers around and... swallows llamas like a snake".
// "use the full potato field as obstacles". All pictures are hers. AI assumptions: every number, and which half does what.
const POT = [["potato-bare", "field-bare"], ["potato-planted", "field-planted"], ["potato-sprouting", "field-sprouting"], ["potato-grown", "field-grown"], ["potato-overgrown", "field-overgrown"]];
window.GOD = PACK.god({
  id: "pachamama", name: "Pachamama", pack: "Andean", realm: "the potato terraces of the Andes", breed: "Llamas", next: { href: "../ahpuch-v2/", name: "Ah Puch" },
  land: { path: "dry-riverbed", slow: "mud", hedge: "dry" }, page: "#5a4322",
  halves: [{ id: "sun", label: "Sun", secs: [22, 20, 18], bar: "#6a4a12", pill: "#3a2808", flash: "255,220,120" }, { id: "rain", label: "Rain", secs: [11, 12, 13], bar: "#1f4a5c", pill: "#102a36", flash: "120,190,220", tint: "rgba(40,80,110,.1)" }],
  art: Object.assign(Object.fromEntries("pachamama pachamama-walk-a pachamama-walk-b amaru amaru-flap amaru-coiled amaru-jaw amaru-slither-1 amaru-slither-2 amaru-slither-3 amaru-eat-1 amaru-eat-2 llama llama-walk-a llama-walk-b llama-scared llama-grumpy llama-spit llama-pummel llama-mow shepherd-pummel shepherd-wipe-1 shepherd-wipe-2 shepherd-wipe-3".split(" ").map(n => [n, `pachamama/art/clean/${n}.png`])), Object.fromEntries("potato-rain falling-potatoes obst-boulder obst-doorway obst-stairs obst-altar obst-rubble obst-hut obst-cactus obst-potato-sacks obst-channel".split(" ").map(n => [n, `pachamama/art/${n}.png`]))),
  walls: { columns: ["obst-boulder", "obst-doorway", "obst-stairs", "obst-altar", "obst-rubble", "obst-hut", "obst-cactus", "obst-potato-sacks", "obst-channel"] },
  goat: { name: "llamas", dir: "art", idle: ["llama"], walk: ["llama-walk-a", "llama-walk-b"], scared: ["llama-scared"], faint: ["llama-grumpy"], more: { llamaSpit: { frames: ["art/llama-spit.png"] }, llamaPummel: { frames: ["art/llama-pummel.png"] }, llamaMow: { frames: ["art/llama-mow.png"] } } },
  pieces: Object.assign({
    E: { role: "god", name: "Pachamama", own: true, img: { idle: "pachamama", walk: ["pachamama-walk-a", "pachamama-walk-b"], act: "potato-rain", fps: 3 }, h: 1.7, speed: .5, range: 6 },
    A: { role: "mob", name: "Amaru", own: true, face: "amaru", move: "hunt", speed: [1, 1.1, 1.2], sight: [3, 3.4, 3.8], range: 6, ring: [.95, 1, 1.1], does: "eat", cool: [9, 8, 7], eat: "was swallowed whole by Amaru", h: 1.35, w: 2,
      img: { idle: K => amaru(K), walk: ["amaru-slither-1", "amaru-slither-2", "amaru-slither-3"], act: ["amaru-eat-1", "amaru-eat-2"] },
      brain(K, o, dt) { o.mt = (o.mt == null ? 5 : o.mt) - dt; if (o.mt <= 0) { o.md = { nap: "flap", flap: "hunt", hunt: "nap" }[o.md || "hunt"]; o.mt = o.md === "hunt" ? K.lv([7, 9, 11]) : o.md === "flap" ? 3 : K.lv([8, 6.5, 5]); }
        if ((o.md || "nap") === "hunt") return false; if (o.md === "flap" && o.rest <= 0) for (const g of K.near(o, 2.6)) g.fear = Math.min(100, g.fear + 26 * dt); return o.rest <= 0 && !K.near(o, .95).length; } }
  }, Object.fromEntries(POT.map(([kind, floor], i) => ["" + i, { role: "tile", tile: "pot" + i, kind, floor }]))),
  stop: { at: "A", range: 3.6 }, food: { name: "potatoes", color: "#b9853f" },
  init(K) { K.flags.grow = 9; K.flags.last = Math.random() < .5 ? "water" : "potatoes"; },
  turn(K, id, first) {
    if (first || id !== "rain") return; const E = K.E, what = K.flags.last = Math.random() < .72 ? (K.flags.last === "water" ? "potatoes" : "water") : K.flags.last;
    if (what === "water") { K.flood({ rise: 2, hold: [4, 5, 6], fall: 3, keep: null }); K.say("Rain! The terraces are flooding."); return; }
    K.flags.spuds = 3; K.say("It's raining potatoes!"); K.stun(2.5, "shepherd-pummel"); E.shake = .3;
    for (const g of K.goats) if (K.out(g)) { const mine = g.st === "follow"; K.hold(g, 2.5, "ow!", (K, g) => { if (mine) K.join(g); }); g.hard = true; }
    const p = [], n = K.lv([5, 8, 11]); for (let i = 0; i < n; i++) { const s = K.randomPath((x, y) => x > 8 && Math.hypot(x + .5 - K.hero.x, y + .5 - K.hero.y) > 1.2); if (!K.things.some(o => E.idx(o.x, o.y) === E.idx(s.x, s.y))) K.set(s.x, s.y, "pot1"); }
    K.retile(t => t === "pot0", "pot1");
  },
  step(K, dt) {   // potatoes grow a stage at a time, and any llama beside a grown patch mows it
    const E = K.E; K.flags.spuds = Math.max(0, (K.flags.spuds || 0) - dt);
    if ((K.flags.grow -= dt) <= 0) { K.flags.grow = K.lv([9, 7, 6]); for (let i = 0; i < E.grid.length; i++) { const m = /^pot([1-3])$/.exec(E.grid[i]); if (m && Math.random() < .6 && !(m[1] === "3" && (E.idx(E.hero.x, E.hero.y) === i || E.goats.some(g => K.out(g) && E.idx(g.x, g.y) === i)))) E.grid[i] = "pot" + (+m[1] + 1); } K.fields = {}; }
    for (const g of K.goats) { if (!K.free(g)) continue; let at = -1; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = Math.floor(g.x) + a, y = Math.floor(g.y) + b, i = y * E.W + x, t = E.grid[i]; if (t === "pot4" || ((t === "pot3" || t === "pot2") && !a && !b)) { at = i; break; } }
      if (at < 0) { g.mow = 0; continue; } g.mow = (g.mow || 0) + dt; if (g.mow > .9) { g.mow = 0; E.grid[at] = "pot0"; K.fields = {}; E.puff(at % E.W + .5, ((at / E.W) | 0) + .5, 6, .9); E.pop(g.x, g.y, "munch"); K.calm(g, 20); if (K.seenOnce("mow")) K.say("Llamas eat their way through a potato field."); } }
  },
  fright(K, g) { const E = K.E; K.drop(g); g.fear = 0; g.st = "held"; g.hold = 1.4; g.look = "ptooey"; g.hard = true; g.grace = 2; g.then = null; if (E.dist(g, E.hero) < 2.6 && !(K.stunT > 0)) { K.stun(1.9, ["shepherd-wipe-1", "shepherd-wipe-2", "shepherd-wipe-3"], 1.6); if (K.seenOnce("spit")) K.say("A scared llama spits. Right in the face."); } },
  goatArt: (K, g) => g.look === "ptooey" ? "llamaSpit" : g.look === "ow!" ? "llamaPummel" : g.mow > 0 ? "llamaMow" : null,
  over(K, v) { if (!(K.flags.spuds > 0)) return; const { ctx, T } = K.E, im = K.E.art("art/falling-potatoes.png"); if (!im) return; const s = T * 1.5; ctx.save(); ctx.globalAlpha = Math.min(1, K.flags.spuds * 2); for (let k = 0; k < 16; k++) { const u = (k * .618) % 1, w = (k * .37 + K.E.time * 1.5) % 1.2; ctx.drawImage(im, v.vx + u * v.vw - s / 2, v.vy + w * v.vh - s, s, s * im.height / im.width); } ctx.restore(); },
  time: [160, 190, 220], eats: ["pot4"],
  maze: { seed: 53, style: "steps", names: ["The first terrace", "The potato steps", "The high terraces"], w: [46, 64, 82], x: [6, 9, 12], tiles: { 1: { n: [1, 2, 2], run: 2 }, 2: { n: [2, 2, 3], run: 2 }, 3: { n: [1, 2, 3], run: 2 }, 4: { n: [2, 3, 5], on: "wall", block: true } }, place: { E: { at: [.4, .6] }, A: { n: [1, 1, 2], at: [.6, .95] } } },
  voice: { god: { bg: "#f6e8c4", line: "#7a4a12", sound: "low", pace: { word: .3, gap: .8 }, face: [.2, 0, .6, .4] }, foe: { bg: "#e4f0d0", line: "#3f6a1a", sound: "reed", face: [.25, .05, .6, .6] } },
  lines: { sniff: "Sniff. Sniff. Is that... POTATOES?", breed: "These are llamas.|They don't faint. They spit.", hello: "Eat, little ones.|I grow more every day.", run: "Slow down and eat.", foe: "Ssss. Snack time?", rule: "Amaru swallows llamas inside its ring. Slip past while it's coiled up asleep.", turn: "You look hungry. Catch!", again: "There's the sun.", far: "My ears are popping." },
  end: "Everyone is home, and full of potatoes.",
  text: { intro: "Your llamas smelled potatoes, shoved the gate open and ran up the terraces. Walk out, gather them, and bring them home to the pen.", goal: "Llamas eat through any full potato field in their way.", rule: "Pachamama's rain is water or potatoes. Potatoes knock everyone flat for a moment. Water floods the terraces, then drains away. Scared llamas spit." },
  rules: [["K", "Llamas instead of goats. They mow any potato patch, and a scared one spits in the shepherd's face."], ["K", "Every 20 seconds or so it's potatoes or water, at random. Potatoes stun everyone; water rises to a full flood, drops to a partial one you can walk through, then dries."], ["K", "Amaru sleeps coiled, flaps in place, or slithers around and swallows llamas."], ["K", "A full potato field blocks the way until a llama eats it."], ["AI", "Potatoes grow one stage every 6 to 9 seconds. Amaru hunts for 7 to 11 seconds, sleeps for 5 to 8, and flaps for 3."]]
});
function amaru(K) { const o = K.one("A"), m = o && o.md || "nap"; return m === "nap" ? "amaru-coiled" : m === "flap" ? ["amaru", "amaru-flap"] : "amaru-jaw"; }
