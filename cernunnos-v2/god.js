// CERNUNNOS, version 2 (Celtic pack). Kelly's rule for his wolf: "howl, it should split into three, it should chase down a goat
// and eat it". Everything else is an AI assumption (Kelly named the art but gave no other rules). His goat is the same drawing as
// Pan's (a duplicate Kelly may replace).
window.GOD = PACK.god({
  id: "cernunnos", name: "Cernunnos", pack: "Celtic", realm: "the deep wood", breed: "Old Irish goats", next: { href: "../morrigan-v2/", name: "The Morrigan" },
  land: { path: "forest-path", slow: "mud", hedge: "forest" }, page: "#22361c",
  halves: [{ id: "quiet", label: "Quiet wood", secs: [28, 26, 24], bar: "#2c4a1e", pill: "#182c0f", flash: "190,240,150" }, { id: "hunt", label: "The hunt", secs: [14, 15, 16], bar: "#1f3d4a", pill: "#10242e", flash: "120,220,230", tint: "rgba(20,60,80,.12)" }],
  art: Object.assign(Object.fromEntries("cern cern-walk-a cern-walk-b cern-magic ghost-dog ghost-dog-run-1 ghost-dog-run-2 ghost-dog-run-3 ghost-dog-run-4 ghost-dog-run-5 ghost-dog-howl ghost-dog-eat goat-idle goat-walk-a goat-walk-b goat-scared goat-faint".split(" ").map(n => [n, `cernunnos/art/clean/${n}.png`])), { hedge: "cernunnos/art/hedge.png" }),
  walls: { inside: ["hedge"], columns: ["../terrain/art/kit/boulder.png"], soft: "#33521f" },
  goat: { name: "his goats", dir: "art", idle: ["goat-idle"], walk: ["goat-walk-a", "goat-walk-b"], scared: ["goat-scared"], faint: ["goat-faint"], note: "the same drawing as Pan's goat, so one of the two needs a new one" },
  pieces: {
    E: { role: "god", name: "Cernunnos", own: true, img: { idle: "cern", walk: ["cern-walk-a", "cern-walk-b"], act: "cern-magic", fps: 3 }, h: 1.75, speed: .6, range: 8, aura: { r: 2.5, fear: -60, wake: true, col: "140,230,110" } },
    H: { role: "mob", name: "ghost hound", own: true, move: "stroll", speed: .8, range: 6, ring: [.8, .85, .9], does: "eat", cool: 6, hideRing: false, img: { idle: "ghost-dog", walk: ["ghost-dog-run-1", "ghost-dog-run-2", "ghost-dog-run-3", "ghost-dog-run-4", "ghost-dog-run-5"], act: K => K.flags.howl > K.E.time ? "ghost-dog-howl" : "ghost-dog-eat", fps: 9 }, h: 1.05, w: 1.7, eat: "was run down by a ghost hound", brain: hunt },
    h: { role: "mob", name: "ghost hound", own: true, move: "stroll", speed: .8, range: 6, ring: .75, does: "eat", cool: 30, img: { idle: "ghost-dog", walk: ["ghost-dog-run-1", "ghost-dog-run-2", "ghost-dog-run-3", "ghost-dog-run-4", "ghost-dog-run-5"], act: "ghost-dog-eat", fps: 9 }, h: 1.05, w: 1.7, eat: "was run down by a ghost hound", brain: hunt }
  },
  turn(K, id, first) {
    if (first) return;
    if (id === "hunt") {   // howl, split into three, each picks a goat and runs it down
      K.flags.howl = K.E.time + 1.6;
      for (const o of K.all("H")) { o.act = 1.6; K.E.popBig(o.x, o.y, "AWOOO!"); for (const g of K.near(o, 3)) g.fear = Math.min(95, g.fear + 45);
        K.after(1.5, K => { for (let i = 0; i < 2; i++) { const s = K.open(o, 1 + i, 3); const h = K.thing("h", s.x, s.y); h.life = 1; K.E.puff(h.x, h.y); } K.E.pop(o.x, o.y, "x3"); }); }
      if (K.seenOnce("howl")) K.say("The hound howled and split in three. Get between them and your goats!");
    } else { K.all("h").forEach(o => { K.E.puff(o.x, o.y); K.gone(o); }); K.all("H").forEach(o => { o.prey = null; }); for (const g of K.goats) if (K.out(g)) { K.wake(g); K.calm(g, 100); } K.E.pop(K.one("E").x, K.one("E").y, "hush"); }
  },
  stop: { at: "H", range: 5.5 }, food: { name: "acorns", color: "#a8722a" },
  maze: { seed: 37, style: "grove", names: ["The acorn wood", "Under the antlers", "The hound's round"], w: [46, 64, 82], x: [6, 9, 12], place: { E: { at: [.4, .55] }, H: { n: [1, 1, 2], at: [.6, .95] } } },
  voice: { god: { bg: "#e4f0d6", line: "#2f5a22", sound: "low", pace: { word: .34, gap: .9 }, face: [.15, 0, .7, .42] }, foe: { bg: "#dff3f4", line: "#1f5a66", face: [.45, .05, .55, .7] } },
  lines: { sniff: "Sniff. Sniff. Is that... ACORNS?", breed: "Forest goats.|They'd follow anyone with a snack.", hello: "Walk softly.|The wood is listening.", run: "Softly.", foe: "Awooo.", rule: "When it howls, it splits in three. Stand close and it gives up the chase.", turn: "The hunt is up.", again: "Hush now. All is well.", far: "It's very tree in here." },
  end: "Everyone is home. The wood is quiet again.",
  text: { intro: "Your goats smelled acorns, shoved the gate open and ran off into the deep wood. Walk out, gather them, and bring them home to the pen.", goal: "Goats near Cernunnos are calm, and fainted ones get up.", rule: "When the ghost hound howls it splits into three, and each one runs down a goat. Stay close to your goats: a hound gives up when you're right there." },
  rules: [["K", "The hound howls, splits into three, chases down a goat and eats it."], ["AI", "The hunt comes on the clock, about every 25 seconds, and lasts 14 to 16. A hound runs straight through the hedges at the nearest goat within 9 squares, faster than you walk, and gives up when you're within a square of it or the goat gets near Cernunnos."], ["AI", "Goats inside Cernunnos's green circle can't be scared, and when the hunt ends he calms the whole wood."]]
});
function hunt(K, o, dt) {
  if (K.phase !== "hunt" || K.flags.howl > K.E.time || o.rest > 0) { o.prey = null; return false; }
  const E = K.E, god = K.one("E"), ok = g => K.free(g) && g.grace <= 0 && E.dist(g, god) > 2.5;
  if (E.dist(o, K.hero) < 1 && !o.scared) { o.scared = 1; o.prey = null; o.rest = 4; E.pop(o.x, o.y, "yipe!"); K.after(4, () => { o.scared = 0; }); return true; }
  if (!o.prey || !ok(o.prey)) { let bd = 9; o.prey = null; const taken = K.all("Hh").map(q => q.prey); for (const g of K.goats) if (ok(g) && !taken.includes(g)) { const d = E.dist(g, o); if (d < bd) { bd = d; o.prey = g; } } }
  if (!o.prey) return false;
  K.fly(o, o.prey, K.lv([2.1, 2.4, 2.6]), dt);
  if (E.dist(o, o.prey) < .5) { if (K.hit(o.prey, "eat", o)) { o.act = .9; o.rest = o.c === "h" ? 30 : 6; } o.prey = null; }
  return true;
}
