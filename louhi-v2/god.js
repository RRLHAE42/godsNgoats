// LOUHI, version 2 (Finnic pack). Maps, goat, food, clock and lines: the Finnic pack's Figma file. Rules from its lo-fi spec (AI
// assumptions): she hid the sun and moon in a mountain, so it's dark until you free them; as an eagle she drops on your herd.
window.GOD = PACK.god({
  id: "louhi", figma: "Finnic/Louhi", name: "Louhi", pack: "Finnic", realm: "the dark north of Pohjola", next: { href: "../pachamama-v2/", name: "Pachamama" },
  land: { path: "snow-path", slow: "ice", slowKind: "ice", hedge: "winter" }, page: "#1c2a44",
  halves: [{ id: "dark", bar: "#1c2648", pill: "#0c1230", flash: "120,140,220" }, { id: "lights", bar: "#1f6a5a", pill: "#0c3a30", flash: "120,250,200", tint: "rgba(60,240,170,.1)" }],
  pieces: {
    E: { role: "god", name: "Louhi", img: "louhi", h: 1.6, speed: .6, range: 8, aura: { r: 2, fear: [18, 24, 30], col: "120,90,190" } },
    M: { role: "mob", name: "the eagle", img: "eagle-form", h: 1.1, w: 1.8, move: "fly", every: [17, 14, 11], first: 11, speed: [3.6, 4, 4.4], ring: 1.3, does: "scatter", cry: "SKREE!" },
    d: { role: "spot", name: "mountain door", img: "mountain-door", h: 1.4, w: 1.6, r: 1.1, visit: true, work: [2, 2.5, 3], pop: "sun and moon!", light: 1.6, got(K) { K.flags.free = 1; K.dark(null); } },
    p: { role: "spot", name: "the Sampo", img: "sampo", h: 1.1, r: 1, light: 2.6, aura: { r: 2.4, fear: -50, wake: true } }
  },
  lock: { what: "sky set free", shut: "The pen opens when the sun and moon are out of the mountain.", open: "The sun and moon are free. The pen is open!" },
  turn(K, id) { if (K.flags.free) return; K.dark(id === "dark" ? { r: [3.1, 2.7, 2.4], a: .84, tint: "8,12,40", fear: [2, 3, 5][K.L.n] } : null); },
  stop: { at: "M", range: 6, through: true }, food: { color: "#f0922a" },
  maze: { place: {} },
  lines: { foe: "SKREEE!", open: "The sky is back. The pen is open!", shut: "It's too dark in there. Free the sun first.", far: "Is it always night here?" },
  end: "Everyone is home, and it's morning.",
  text: { goal: "Find the mountain door and stay beside it until the sun and moon are free. That opens the pen.", rule: "It's dark, and you carry a small light. The northern lights show you everything for a moment. Louhi's eagle drops on your herd: stand right beside your goats and it turns away." },
  rules: [["S", "Louhi hid the sun and moon in a mountain. Free them and the pen opens."], ["S", "She becomes a giant eagle that swoops on goats and scatters them."], "Opening the door takes 2 to 3 seconds. Goats near the Sampo are calm."]
});
