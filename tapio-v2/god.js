// TAPIO, version 2 (Finnic pack). Kelly's rules: "the walls and trees and paths move... with his magic mist, the goats freak out
// and blast through different obstacles... If they're following the shepherd, they run him over." The mist "should just be parts...
// whatever the goats break, they break... then the map is reconstructed". All pictures are hers. AI assumptions: every number.
window.GOD = PACK.god({
  id: "tapio", name: "Tapio", pack: "Finnic", realm: "the moving forest", breed: "Finnish landrace goats", next: { href: "../pachamama-v2/", name: "Pachamama" },
  land: { path: "pine-path", slow: "mud", hedge: "forest" }, page: "#1f3320",
  halves: [{ id: "still", label: "Still wood", secs: [28, 25, 22], bar: "#2a4a2c", pill: "#162c18", flash: "200,240,190" }, { id: "mist", label: "Mist", secs: 9, bar: "#4a6a78", pill: "#2a404a", flash: "220,240,245" }],
  art: Object.assign(Object.fromEntries("tapio tapio-walk-a tapio-walk-b tapio-magic goat-idle goat-walk-a goat-walk-b goat-yell goat-rear goat-charge-start goat-run-2 goat-run-3 goat-run-4 goat-run-5 goat-boulder-smash goat-hedge-smash goat-shepherd-smash shepherd-down shepherd-up".split(" ").map(n => [n, `tapio/art/clean/${n}.png`])), Object.fromEntries("hedge boulder tree-spruce tree-twin tree-pine tree-log tree-stump".split(" ").map(n => [n, `tapio/art/${n}.png`])), { "mist-soft": "mist-soft" }),
  walls: { inside: ["hedge", "tree-spruce", "hedge", "tree-twin", "tree-pine", "hedge"], edge: ["hedge", "tree-spruce"], columns: ["boulder", "tree-log", "tree-stump"], soft: "#2f4f24" },
  goat: { name: "his goats", dir: "art", idle: ["goat-idle"], walk: ["goat-walk-a", "goat-walk-b"], scared: ["goat-yell"], faint: ["goat-yell"], note: "no fainted goat is drawn yet, so the yelling one stands in", more: { goatRear: { frames: ["art/goat-rear.png", "art/goat-charge-start.png"], fps: 2 }, goatRun: { frames: [2, 3, 4, 5].map(n => `art/goat-run-${n}.png`), fps: 12 }, goatSmash: { frames: ["art/goat-hedge-smash.png"] } } },
  pieces: { E: { role: "god", name: "Tapio", own: true, img: { idle: "tapio", walk: ["tapio-walk-a", "tapio-walk-b"], act: "tapio-magic", fps: 3 }, h: 1.75, speed: .6, range: 7, aura: { r: 2, fear: -30, col: "170,230,150" } } },
  init(K) { K.flags.broken = []; },
  turn(K, id, first) {
    if (first) return; const E = K.E;
    if (id === "mist") {   // patches of the forest move, and every goat inside a patch panics and charges
      const n = K.lv([2, 3, 4]); K.flags.mist = [];
      for (let i = 0; i < n; i++) { const c = i ? K.randomPath((x, y) => Math.abs(x - K.hero.x) < 22) : { x: K.hero.x + 3, y: 3.5 }; K.flags.mist.push({ x: c.x, y: c.y, r: K.lv([3.4, 3.8, 4.2]) }); }
      for (const [x, y] of K.flags.broken) if (E.grid[y * E.W + x] === "floor" && !K.goats.some(g => K.out(g) && E.idx(g.x, g.y) === y * E.W + x) && E.idx(K.hero.x, K.hero.y) !== y * E.W + x) E.grid[y * E.W + x] = "wall";   // what they broke is rebuilt
      K.flags.broken = []; for (const m of K.flags.mist) K.reshape(4, m);
      const f = E.distField(K.gate()); for (const g of K.goats) if (K.out(g) && f[E.idx(g.x, g.y)] > 1e8) K.reshape(3, { x: g.x, y: g.y, r: 5 });
      for (const g of K.goats) if (K.free(g) && K.flags.mist.some(m => E.dist(g, m) < m.r)) { const mine = g.st === "follow"; K.drop(g); g.st = "rear"; g.t = .9; g.at = mine; }
      if (K.seenOnce("mist")) K.say("Tapio's mist: the forest moves, and goats in it bolt straight through the hedges!");
    } else K.flags.mist = null;
  },
  mind(K, g, dt) {
    const E = K.E;
    if (g.st === "rear") { g.mv = false; if ((g.t -= dt) <= 0) { const dx = K.hero.x - g.x, dy = K.hero.y - g.y; g.st = "charge"; g.t = 1 + Math.random() * .6; if (g.at && Math.hypot(dx, dy) < 5) g.dir = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]; else g.dir = [[1, 0], [-1, 0], [1, 0], [-1, 0], [0, 1], [0, -1]][K.rnd(6)]; if (g.at) { g.y += 0; } } return true; }
    if (g.st === "charge") {
      const sp = 5.2 * dt, nx = g.x + g.dir[0] * (sp + .3), ny = g.y + g.dir[1] * (sp + .3), X = Math.floor(nx), Y = Math.floor(ny), i = Y * E.W + X, t = E.tileAt(nx, ny); g.mv = true; if (g.dir[0]) g.face = g.dir[0];
      if (g.at && E.dist(g, K.hero) < .6) { g.at = false; if (!(K.stunT > 0)) { K.stun(1.8, ["shepherd-down", "shepherd-down", "shepherd-up"], 1.6); E.shake = .3; E.popBig(K.hero.x, K.hero.y, "OOF!"); if (K.seenOnce("oof")) K.say("Your own goats ran you over. Up you get."); } }
      const solid = E.goatBlocks(t);
      if (solid) { if (t === "wall" && X > 7 && X < E.W - 1 && Y > 0 && Y < E.H - 1 && !E.push.has(i)) { E.grid[i] = "floor"; K.fields = {}; K.flags.broken.push([X, Y]); g.smash = .25; E.shake = .15; E.puff(X + .5, Y + .5, 8, 1.6); E.pop(X + .5, Y + .5, "CRUNCH"); } else g.t = 0; }
      else { g.x += g.dir[0] * sp; g.y += g.dir[1] * sp; const a = g.dir[0] ? "y" : "x"; g[a] += (Math.floor(g[a]) + .5 - g[a]) * Math.min(1, dt * 10); }
      g.smash = Math.max(0, (g.smash || 0) - dt); if ((g.t -= dt) <= 0) { g.st = "idle"; g.grace = 1; g.x = Math.floor(g.x) + .5; g.y = Math.floor(g.y) + .5; } return true;
    }
    return false;
  },
  goatArt: (K, g) => g.st === "rear" ? "goatRear" : g.st === "charge" ? (g.smash > 0 ? "goatSmash" : "goatRun") : null,
  over(K) { if (!K.flags.mist) return; const { ctx, T } = K.E, im = K.E.art("art/mist-soft.png"); if (!im) return; ctx.save(); for (const m of K.flags.mist) for (let k = 0; k < 5; k++) { const a = k * 1.256 + K.E.time * .25, r = m.r * (k ? .45 : 0); ctx.globalAlpha = .42; const s = m.r * 1.7 * T; ctx.drawImage(im, (m.x + Math.cos(a) * r) * T - s / 2, (m.y + Math.sin(a) * r * .6) * T - s / 2, s, s); } ctx.restore(); },
  stop: { at: "E", range: 4.5 }, food: { name: "cloudberries", color: "#f0922a" },
  maze: { seed: 41, style: "switch", names: ["The spruce wood", "The pine that walked", "The forest rearranged"], w: [46, 64, 80], x: [6, 9, 12], place: { E: { at: [.35, .55] } } },
  voice: { god: { bg: "#e3efdc", line: "#2a5230", sound: "low", pace: { word: .34, gap: .9 }, face: [.15, 0, .7, .42] }, foe: { bg: "#e3efdc", line: "#2a5230", sound: "low", face: [.15, 0, .7, .42] } },
  lines: { sniff: "Sniff. Sniff. Is that... CLOUDBERRIES?", breed: "These goats panic in fog.|They go straight. Through everything.", hello: "You came in one way.|You'll go out another.", run: "The trees see you.", foe: "Mind the mist.", rule: "In the mist the forest moves and goats charge. Step out of their way.", turn: "Move, my trees.", again: "There. That's better.", far: "Was that tree there before?" },
  end: "Everyone is home, and the forest is somewhere else.",
  text: { intro: "Your goats smelled cloudberries, shoved the gate open and ran off into Tapio's forest. Walk out, gather them, and bring them home to the pen.", goal: "The way out won't look like the way in.", rule: "When Tapio's mist comes down, parts of the forest move and goats in it charge straight through hedges and rocks. If they were following you, they run you over." },
  rules: [["K", "Tapio's magic mist moves the walls, trees and paths, in parts of the map at a time."], ["K", "In the mist the goats panic and blast through obstacles. What they break stays broken until the next mist, when the forest is rebuilt."], ["K", "Goats following the shepherd run him over, and he has to get up."], ["AI", "The mist comes every 22 to 28 seconds in 2 to 4 patches, one of them near you. No goat, shrine or pen is ever cut off."]]
});
