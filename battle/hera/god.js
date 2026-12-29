// ============================================================
//  HERA, battle mode (Dec 29). Kelly: "you can either be Hera or Shepherd, and you're either trying to collect more sheep, more goats, or turn more goats gold."
//  "in battle mode, the apples aren't all over the ground. Hera's just carrying one, and so they turn gold when she goes to touch the goats."
//  The shepherd can splash a gold goat with spring water to win it back ("Yes"), "every, I don't know, 5 minutes or something... on the same clock, Hera can use her jealous rage to scare goats and have some break out of the pen."
//  "Yes, no rug": plain marble floor. Scared goats smash vases and moving walls.
//  AI assumptions: this map, every number (the shared clock rings every 18 seconds, to fit a 90 second round), the peacock being here at all.
//  Left half only; the right half is its mirror.
//    T apple hedge   b plain wall   t torch   n crown niche   a apple niche   h feather band   p peacock wall   k gold key band   C flame column   c flower column
//    V vase   I moving wall (both block until a scared goat smashes them)   K throne   Q the peacock's perch   S shrine   W spring
//    . orchard path   , palace floor   D open door   m mud   P pen   G gate   f the pen's railing beside the gate   F railing
// ============================================================
(root => {
  const wall = "wall";
  root.GOD = {
    id: "hera", name: "Hera's orchard", monster: "hera",
    time: 90, winter: 0, summer: 999,
    kinds: { T: wall, b: wall, t: wall, n: wall, a: wall, h: wall, p: wall, k: wall, C: wall, c: wall, K: wall, Q: wall, W: wall, V: "vase", I: "crate" },
    map: [
      "TTTTTTbtnhp",
      "T.....D,V,K",
      "TTTT.Tk,,,K",
      "TPPG.TaC,,,",
      "TPPf..D,,,Q",
      "TTTT.Tac,,,",
      "TWW..mI,,,S",
      "TWWF..b,V,S",
      "TTTTTTbtnhp"
    ],
    goats: [[5, 1], [7, 2], [9, 3], [8, 5], [9, 6], [4, 6], [9, 1]],
    carrots: [[1, 1], [3, 1], [5, 7], [4, 4], [8, 3], [7, 7]],
    persephone: null, peacock: { y: 4, first: 11, every: 13, reach: 3.2 },
    power: { first: 12, every: 18 },
    giftRow: 3, lastGoat: 5,
    more: { first: 12, every: 12, times: 3, mid: true }
  };
})(typeof window === "object" ? window : globalThis);
