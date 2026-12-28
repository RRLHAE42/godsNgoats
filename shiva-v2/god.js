// SHIVA, version 2 (Hindu pack). Held back: it waits for a sensitivity reader before any release. Kelly's rule: "snakes, creatures,
// skeletons... the only way you can clear is if you take the ride on a bull" (Nandi). Maps, goat, food, clock and lines: the Hindu
// pack's Figma file. The drum, the third eye and the numbers are its lo-fi spec (AI assumptions).
const foe = (name, img, w) => ({ role: "mob", name, img, h: 1.1, w, move: "stroll", speed: [.8, .95, 1.1], range: 7, ring: [1.1, 1.3, 1.5], cool: [15, 12, 9], word: "!", eat: "was taken by the " + name.replace(/^the /, ""), does: (K, g, o) => K.flags.ride && K.E.dist(g, K.hero) < 3 ? false : K.hit(g, "eat", o), brain(K, o, dt) { const d = K.E.dist(o, K.hero); if (K.flags.ride ? d < 2.6 : d < .95) { if (!(o.flee > 0)) K.E.pop(o.x, o.y, "!"); o.flee = 1.6; o.rest = Math.max(o.rest, 2.5); } return false; } });
window.GOD = PACK.god({
  id: "shiva", figma: "Hindu/Shiva", name: "Shiva", pack: "Hindu", realm: "the road to Mount Kailash", next: { href: "../rama-v2/", name: "Rama" },
  land: { path: "snow-path", slow: "shallow-water", slowKind: "water-partial", hedge: "winter" }, page: "#3a4a7a",
  halves: [{ id: "rests", bar: "#4a5a8a", pill: "#20294a", flash: "225,235,255" }, { id: "dance", bar: "#6a2a5a", pill: "#380f2e", flash: "255,180,225", tint: "rgba(90,30,80,.12)" }],
  walls: { columns: ["kailash-snow", "../terrain/art/kit/boulder-ash.png"] },
  art: { nandi: "nandi" },
  pieces: {
    E: { role: "god", name: "Shiva", img: "shiva", h: 1.8, speed: .5, range: 6, aura: { r: 2.6, fear: -70, wake: true, col: "200,215,255" } },
    M: foe("the snakes", "snakes", 1.5), a: foe("the ganas", "ganas", 1.8), b: foe("the skeletons", "skeletons", 1.6),
    n: { role: "spot", name: "Nandi", img: "nandi", h: 1.3, w: 1.8, visit: true, work: .6, pop: "up you get!", say: "You're riding Nandi. The snakes, the ganas and the skeletons step aside for you.", got(K, o) { K.flags.ride = 1; K.gone(o); } },
    w: { role: "tile", tile: "drum wall", kind: "fence", floor: "snow-path", img: "damaru", tint: "rgba(120,60,110,.4)" },
    e: { role: "spot", name: "third eye", face: "shiva", h: .6, flat: true }
  },
  eats: ["drum wall"],
  lock: { what: "ride on Nandi", shut: "The only way to clear this level is on Nandi's back. Find the bull!", open: "You're riding Nandi. The pen is open!" },
  init(K) { K.flags.dw = []; K.E.grid.forEach((t, i) => { if (t === "drum wall") K.flags.dw.push(i); }); },
  step(K, dt) { const E = K.E; if (K.flags.ride) for (const g of K.near(K.hero, 3)) K.calm(g, 24 * dt); if (K.phase !== "dance") return; K.flags.bt = (K.flags.bt == null ? 1 : K.flags.bt) - dt; if (K.flags.bt <= 0) { K.flags.bt = K.lv([5, 4.2, 3.5]); K.flags.odd = !K.flags.odd; E.shake = .12; E.pop(K.hero.x, K.hero.y - .7, "dum dum"); K.flags.dw.forEach((i, n) => { const on = (n % 2 === 0) === K.flags.odd; if (on && E.grid[i] === "floor" && E.idx(K.hero.x, K.hero.y) !== i && !K.goats.some(g => K.out(g) && E.idx(g.x, g.y) === i)) E.grid[i] = "drum wall"; else if (!on && E.grid[i] === "drum wall") E.grid[i] = "floor"; }); K.fields = {}; K.reshape(1, { x: K.hero.x, y: K.hero.y, r: 9 }); } },
  turn(K, id, first) { if (id !== "rests" || first) return; const y = K.hero.y > 3.5 ? 4 : 2, x = Math.floor(K.hero.x); K.flags.eye = { y, x0: x - 7, x1: x + 7, t: K.E.time + 7 }; K.lane(y, x - 7, x + 7, 7); if (K.seenOnce("eye")) K.say("His third eye opens and burns a lane through the hedges for a moment."); },
  under(K) { const e = K.flags.eye; if (!e || e.t < K.E.time) return; const { ctx, T } = K.E; ctx.save(); ctx.globalAlpha = .4 + .15 * Math.sin(K.E.time * 9); ctx.fillStyle = "#ffb84a"; ctx.fillRect(e.x0 * T, (e.y + .15) * T, (e.x1 - e.x0 + 1) * T, T * .7); ctx.restore(); },
  drawables: K => K.flags.ride ? [{ y: K.hero.y + .02, d: () => { const im = K.E.art("art/nandi.png"), T = K.E.T; if (im) K.E.drawFeet(im, K.hero.x * T, (K.hero.y + .45) * T, T * .95, K.hero.face < 0); } }] : [],
  stop: { at: "Mab", range: 4.6 }, food: {},
  maze: { place: { a: { n: [1, 1, 2], at: [.25, .7], apart: 5 }, b: { n: [1, 1, 2], at: [.5, .98], apart: 5 } } },
  lines: { foe: "Hsss. Grr. Clack.", far: "The skeleton waved. I waved. Then I fainted." },
  end: "Everyone is home. Nandi would like his ears scratched.",
  text: { goal: "Find Nandi the bull and ride him. The only way to clear the level is on his back.", rule: "Snakes, ganas and skeletons roam the lanes and take goats inside their rings. On foot, walk straight at one to drive it back. On Nandi they step aside for you and goats near you stay calm. When Shiva dances, walls shift on the drum beat." },
  rules: [["K", "Snakes, creatures and skeletons. The only way to clear the level is to ride the bull, Nandi."], ["S", "While you ride Nandi the creatures keep away, because Shiva is lord of animals."], ["S", "On each drum beat of his dance, walls open and others close. Nobody is ever cut off."], ["S", "His third eye burns a lane open for 7 seconds."], "The Figma maps have one creature marker; the build adds ganas and skeletons, two to four in all."]
});
