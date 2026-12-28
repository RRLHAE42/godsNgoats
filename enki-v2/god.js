// ENKI, version 2 (Mesopotamian pack). From the lo-fi spec and the first build (AI assumptions): canals with sluice gates that swap
// open and shut; carry the me tablets to the boat; when every tablet is aboard the boat sails and the pen opens; enkum in the water.
const open = (K, w) => (K.flags.swap ? "b" : "a") === w;
window.GOD = PACK.god({
  id: "enki", name: "Enki", pack: "Mesopotamian", realm: "the canals of Eridu", breed: "Meriz goats", next: { href: "../cernunnos-v2/", name: "Cernunnos" },
  land: { path: "sand-path", slow: "marsh-water", slowKind: "water-stagnant", hedge: "marsh" }, page: "#1f4a52",
  halves: [{ id: "one", label: "Upper gates open", secs: [15, 13, 12], bar: "#1f5a66", pill: "#0d3038", flash: "150,230,240" }, { id: "two", label: "Lower gates open", secs: [15, 13, 12], bar: "#27486e", pill: "#10243e", flash: "150,190,250" }],
  walls: { columns: ["canals", "../terrain/art/kit/boulder.png"] },
  pieces: {
    E: { role: "god", name: "Enki", img: "enki", h: 1.6, speed: .5, range: 5, aura: { r: 2.4, fear: -40, col: "120,210,240" } },
    B: { role: "spot", name: "the me boat", img: "boat", h: 1.1, w: 1.9, r: 1, pop: "aboard!" },
    t: { role: "item", name: "me tablet", img: "me-tablets", carry: true, to: "B", need: true, h: .7, pop: "a me tablet", say: null },
    M: { role: "mob", name: "enkum", h: .9, ground: "canal", water: "canal", move: "stroll", speed: 1.2, range: 4, ring: [.95, 1.1, 1.2], does: "scare", cool: 3, word: "splash!", shoo: false },
    R: { role: "tile", tile: "canal", kind: "water-full", floor: "deep-water" },
    a: { role: "tile", tile: "sluiceA", kind: K => open(K, "a") ? "path" : "water-full", floor: K => open(K, "a") ? "dry-riverbed" : "deep-water", img: "sluice-gates", mark: K => open(K, "a") ? null : "shut" },
    b: { role: "tile", tile: "sluiceB", kind: K => open(K, "b") ? "path" : "water-full", floor: K => open(K, "b") ? "dry-riverbed" : "deep-water", img: "sluice-gates", mark: K => open(K, "b") ? null : "shut" }
  },
  lock: { n: [2, 2, 3], what: "tablets aboard", shut: "The pen opens when enough me tablets are on the boat.", open: "That's enough tablets. The boat sails and the pen is open!" },
  turn(K, id) { K.flags.swap = id === "two"; K.fields = {}; if (K.seenOnce("swap" + id) && id === "two") K.say("The sluices swapped: open gates shut, shut gates open."); },
  stop: { at: "ME", range: 3.6, through: true }, food: { name: "carp and onions", color: "#8fae5a" },
  maze: { seed: 131, style: "lanes", deep: "M", names: ["The sweet water", "The sluice gates", "The boat of heaven"], w: [46, 64, 82], x: [5, 8, 11], rivers: { ch: "R", ford: "s", n: [2, 3, 4], fords: 2, wide: 1, from: .24, to: .95, open: true }, place: { E: { at: [.3, .5] }, B: { at: [.13, .24] }, t: { n: [2, 3, 4], at: [.35, 1], apart: 5 } },
    after(G, n, { r, W, whole }) { for (let x = 6; x < W; x++) { let k = 0; for (let y = 1; y < 6; y++) if (G[y][x] === "s") G[y][x] = "ab"[k++ % 2]; } let k = 0; for (let x = 8; x < W - 1 && k <= n; x++) for (const y of [2, 4]) if (G[y][x] === "R" && r() < .7) { G[y][x] = "M"; k++; break; } return whole("a") && whole("b"); } },
  lines: { breed: "Meriz goats.|They think water is a wall. They're right.", hello: "I keep the rules of the world.|They're over there. And over there.", foe: "Blub.", rule: "The gates swap on the clock. If one is shut, wait, or use the other.", turn: "And... switch.", again: "Back they go.", open: "She's sailing! The pen is open!", shut: "The boat needs more tablets first.", far: "Is this the same canal?" },
  end: "Everyone is home, and the boat reached Uruk.",
  text: { goal: "Carry me tablets to the boat, one at a time. When it has enough to sail, the pen opens.", rule: "Cross the canals only where a sluice gate is open. On the clock the open gates shut and the shut ones open. Enkum in the water frighten goats." },
  rules: [["S", "Canals cut the marsh. Sluice gates are the crossings, and they swap open and shut on the clock."], ["S", "Bring every me tablet to the boat to open the pen."], "One of each canal's two gates is always open, so nobody is stuck for long. The enkum are a plain labeled shape: they have no sketch yet."]
});
