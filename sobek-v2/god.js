// SOBEK, version 2 (Egyptian pack). Kelly's rules: "When the god raises his staff, it floods the map... fill with crocodiles...
// anywhere there's a goat or the shepherd, they're just on a little island of map for a minute while the waters rise and
// recede." "crocodiles everywhere. They swim, they're on land... Your goats just kind of jump and quiver and stand in place."
// "the gators need to eat your goats when they get into the radius of the gator." "If you're next to a swimming gator... with
// goats, it should eat your goats." All pictures are hers. AI assumptions: every number; river crocodiles keep to the river.
window.GOD = PACK.god({
  id: "sobek", name: "Sobek", pack: "Egyptian", realm: "the marsh canals of the Nile", breed: "Zaraibi goats", next: { href: "../anubis-v2/", name: "Anubis" },
  land: { path: "sand-path", slow: "marsh-water", slowKind: "water-stagnant", hedge: "marsh" }, page: "#2f4a2a", splash: null,
  halves: [{ id: "dry", label: "Low water", secs: [30, 27, 24], bar: "#3a5a24", pill: "#22380f", flash: "255,226,120" }, { id: "flood", label: "Flood", secs: [13, 14, 15], bar: "#14506a", pill: "#0a3040", flash: "80,170,220" }],
  art: Object.fromEntries("sobek sobek-walk-a sobek-walk-b sobek-flood croc croc-walk-1 croc-walk-2 croc-walk-3 croc-walk-4 croc-swim-1 croc-swim-2 croc-swim-3 croc-swim-4 croc-eat-land croc-eat-water goat-idle goat-walk-a goat-walk-b goat-scared-2 goat-scared-3 goat-scared-4 goat-scared-5".split(" ").map(n => [n, `sobek/art/clean/${n}.png`]).concat([1, 2, 3, 4].flatMap(n => [[`wall-stone-${n}`, `sobek/art/wall-stone-${n}.png`], [`wall-plant-${n}`, `sobek/art/wall-plant-${n}.png`]]))),
  walls: { columns: ["wall-stone-1", "wall-plant-1", "wall-stone-2", "wall-plant-2", "wall-stone-3", "wall-plant-3", "wall-stone-4", "wall-plant-4"] },
  goat: { name: "Zaraibi goats", dir: "art", idle: ["goat-idle"], walk: ["goat-walk-a", "goat-walk-b"], scared: ["goat-scared-2"], faint: ["goat-scared-4"], more: { goatJump: { frames: ["art/goat-scared-3.png", "art/goat-scared-4.png", "art/goat-scared-5.png"], fps: 5 } } },
  pieces: {
    E: { role: "god", name: "Sobek", own: true, img: { idle: "sobek", walk: ["sobek-walk-a", "sobek-walk-b"], act: "sobek-flood", fps: 3 }, h: 1.7, speed: .6, range: 7 },
    C: { role: "mob", name: "crocodile", own: true, ground: "river", water: "river", move: "stroll", speed: 1.4, range: 4, ring: [.95, 1.2, 1.35], does: "eat", cool: [12, 8, 7], shoo: false, img: { idle: ["croc-swim-1", "croc-swim-2"], walk: ["croc-swim-1", "croc-swim-2", "croc-swim-3", "croc-swim-4"], act: "croc-eat-water", fps: 5 }, h: .85, w: 1.7, eat: "was eaten by a crocodile" },
    D: { role: "mob", name: "crocodile", own: true, move: "hunt", speed: [.8, 1, 1.1], sight: [2.2, 3, 3.4], range: 5, ring: [.85, 1, 1], does: "eat", cool: [10, 9, 8], shoo: K => !K.flock.length, img: { idle: "croc", walk: ["croc-walk-1", "croc-walk-2", "croc-walk-3", "croc-walk-4"], act: "croc-eat-land" }, h: .85, w: 1.7, eat: "was eaten by a crocodile", when: "dry" },
    c: { role: "mob", name: "crocodile", own: true, water: "sea", move: "stroll", speed: 1.7, range: 6, ring: [.9, 1.05, 1.1], does: "eat", cool: 12, shoo: false, img: { idle: ["croc-swim-1", "croc-swim-2"], walk: ["croc-swim-1", "croc-swim-2", "croc-swim-3", "croc-swim-4"], act: "croc-eat-water", fps: 5 }, h: .85, w: 1.7, eat: "was eaten by a crocodile" },
    R: { role: "tile", tile: "river", kind: "water-full", floor: "deep-water" }, s: { role: "tile", tile: "ford", kind: "water-partial", floor: "shallow-water" }
  },
  stop: { at: "CDc", range: 3.2 }, food: { name: "lotus bread", color: "#e9b04a" },
  turn(K, id) {
    if (id !== "flood") return;
    K.flood({ rise: 2, hold: [8, 9, 10], fall: 2.5, full(K) {
      for (const g of K.goats) if (K.out(g) && g.st !== "fainted") { const mine = g.st === "follow"; K.hold(g, K.fl.hold ? K.lv(K.fl.hold) : 8, "eek", (K, g) => { if (mine && K.E.dist(g, K.hero) < 4) K.join(g); }); g.hard = true; }
      const n = K.lv([2, 3, 4]); for (let i = 0; i < n; i++) { const sea = []; for (let j = 0; j < K.E.grid.length; j++) if (K.E.grid[j] === "sea" && Math.hypot(j % K.E.W - K.hero.x, ((j / K.E.W) | 0) - K.hero.y) < 12 && !K.goats.some(g => K.out(g) && Math.hypot(j % K.E.W + .5 - g.x, ((j / K.E.W) | 0) + .5 - g.y) < 2.2)) sea.push(j); if (sea.length) { const j = sea[K.rnd(sea.length)]; K.thing("c", j % K.E.W, (j / K.E.W) | 0).rest = 3 + i * 2; } }
    }, ebb(K) { K.all("c").forEach(o => K.gone(o)); for (const g of K.goats) if (g.st === "held" && g.look === "eek") g.hold = Math.min(g.hold, .5); } });
  },
  goatArt: (K, g) => g.look === "eek" ? "goatJump" : null,
  time: [150, 180, 210],
  maze: { seed: 11, style: "lanes", names: ["The low canal", "The temple landing", "The crocodile mile"], w: [46, 66, 84], deep: "C", rivers: { ch: "R", ford: "s", n: [2, 3, 4], fords: [2, 2, 1], wide: [1, 1, 2], from: .2, to: .9 }, x: [6, 8, 11], place: { E: { at: [.4, .6] }, D: { n: [1, 2, 3], at: [.3, .95] } },
    after(G, n, { r, W }) { let k = 0; for (let x = 8; x < W - 1; x++) for (const y of [1, 2, 3, 4, 5]) if (G[y][x] === "R" && [1, -1].some(d => (G[y + d] || [])[x] === "R") && k <= n && r() < .5 && !G.slice(1, 6).some(q => q.slice(Math.max(0, x - 3), x + 3).includes("C"))) { G[y][x] = "C"; k++; } if (!k) for (let x = 8; x < W - 1 && !k; x++) for (const y of [2, 4, 1, 5, 3]) if (G[y][x] === "R") { G[y][x] = "C"; k = 1; break; } } },
  voice: { god: { bg: "#e2f0d2", line: "#2c5a24", sound: "low", pace: { word: .3, gap: .8 }, face: [.2, 0, .6, .4] }, foe: { bg: "#e6efc9", line: "#3a5a1a", face: [.4, .1, .6, .8] } },
  lines: { sniff: "Sniff. Sniff. Is that... BREAD?", breed: "These are Zaraibi goats. When they're scared, they jump and quiver.", hello: "This is my river.|All of it.", run: "No splashing.", foe: "Snap.", rule: "Keep your goats out of its ring. In the water it's bolder.", turn: "Rise, water.", again: "There. Clean.", far: "I don't like the logs here." },
  end: "Everyone is home, and only a little wet.",
  text: { intro: "Your goats smelled bread on the temple steps, shoved the gate open and ran down the marsh canals. Walk out, gather them, and bring them home to the pen.", goal: "Cross the river at the shallow fords. Shrines send goats straight home.", rule: "Crocodiles eat any goat inside their red ring. When Sobek raises his staff the maze floods: you and your goats wait on little islands until the water goes down." },
  rules: [["K", "When Sobek raises his staff the map floods and fills with crocodiles, and everyone is left on a little island while the water rises and goes down."], ["K", "Crocodiles swim, walk on land, and eat goats that get inside their ring. Next to a swimming crocodile with goats, it eats your goats."], ["K", "In a flood the goats jump, quiver and stand in place."], ["AI", "A flood comes every 24 to 30 seconds and stays deep for 8 to 10. On land, with no goats behind you, you can walk up to a crocodile and it backs off."], ["AI", "Three new mazes with river crossings, made for this version."]]
});
