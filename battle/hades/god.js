// ============================================================
//  HADES, battle mode (Dec 29). Kelly: "For Hades battle mode, you're either Cerberus or the shepherd, if you're Cerberus, you are corralling them all into a pen that has a little doghouse in it."
//  "he chases them there and then guards them there, and you don't get them back until he falls asleep."
//  Her rules for his world kept here: his palace is inside, the grounds outside; lakes of souls, not lava; no winter; teal bones that turn to the rust goats only inside
//  Persephone's circle; the level starts dark and he lights the torches; honey cake puts Cerberus to sleep; his doghouse isn't in front of a palace door.
//  Left half only; the right half is its mirror. Every number is an AI assumption (tools/fair.cjs hades).
//    # dogwood hedge   B palace wall   T torch   C carving   N niche   W plant column   L flame column   K throne   D doorway   F fence (outside)   O lake of souls
//    . ash path   , palace floor   m mud   S shrine   P pen   G gate   f the pen's fence beside the gate
// ============================================================
(root => {
  root.GOD = {
    id: "hades", name: "Hades' palace", monster: "hound",
    time: 90, winter: 0, summer: 999, gift: "cake",
    kinds: { B: "wall", T: "wall", C: "wall", N: "wall", W: "wall", L: "wall", K: "wall" },
    map: [
      "######BTBNC",
      "#.....D,,,K",
      "####.#C,W,K",
      "#PPG.#B,,,,",
      "#PPf.#T,L,O",
      "####.#B,,,,",
      "#.F.m.D,W,S",
      "######B,,,S",
      "######BTBNC"
    ],
    goats: [[5, 1], [9, 1], [7, 2], [9, 4], [7, 4], [9, 7], [8, 5]],
    carrots: [[1, 1], [1, 6], [8, 1], [8, 3], [4, 5], [7, 7]],
    persephone: { y: 5, radius: 1.8, speed: .8, range: 2.8, every: 99, max: 0 },
    visit: { first: 16, stay: 15, away: 18 },
    giftRow: 3, lastGoat: 5,
    tune: { gift: { first: 14, every: 22, last: 6, stare: 4, loud: 6 } }
  };
})(typeof window === "object" ? window : globalThis);
