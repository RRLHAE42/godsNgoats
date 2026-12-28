// ============================================================
//  ASSET MAP  —  the Hera level, version 2. One set of tiles for each half of the clock: "calm" and "eye" (the peacock's
//  giant eye is open). The orchard itself looks the same in both; the eye is drawn over it (god.js). art/MANIFEST.md says
//  where each file came from.
//  Kelly's art: her Hera pieces in Figma "Greece", page "Hera · Pieces" (and "Shared / Red leaf wall" from her walls),
//  her Hera, peacock and Boer goat. Kelly (Dec 28): "Use the new walls and columns throughout."
//  Which picture goes on which square (design page A, "Which picture goes on which square"): count columns and rows from 0
//  at the top left; picture number = (column x 7 + row x 13 + (column x row) mod 5) mod the length of the list.
//   edge:    the outside edge: Red leaf wall
//   inside:  every inside wall: Peacock hedge
//   columns: the X squares: 0 Gold leaf column, 1 Peacock column
//   push:    the I squares (they slide): 0 Marble block, 1 Apple basket, 2 Chest, 3 Vase, 4 Planter, 5 Cushions
//  The ground is the shared Meadow path (the design's maps use it; an Orchard path is still to make), mud the shared mud.
//  Still to make (design: "use the labeled placeholder until then"): Gold railing, Shrine. Their labeled stand-ins are
//  exported from the design as they are (art/stand-ins/).
// ============================================================
(() => {
  const walls = {
    edge: ["art/walls/wall-redleaf.png"],
    inside: ["art/walls/hedge-peacock.png"],
    columns: ["art/walls/col-goldleaf.png", "art/walls/col-peacock.png"],
    push: ["marble", "applebasket", "chest", "vase", "planter", "cushions"].map(n => "art/push/" + n + ".png")
  };
  const shared = {
    land: "orchard",
    floor: ["../terrain/art/meadow-path-1.png", "../terrain/art/meadow-path-2.png", "../terrain/art/meadow-path-3.png"],
    mud: "../terrain/art/mud.png", fence: "art/stand-ins/gold-railing.png", shrine: "art/stand-ins/shrine.png", pen: "art/pen.png",
    tree: "art/apple-tree.png", walls,
    // Kelly's golden apples and giant eye (Hera page, saved Dec 28; art/MANIFEST.md). Which apple shows where is an AI assumption:
    // the heap in the opening = her apple pile; a tree's apples-left count = her whole apple, an eaten one = her apple core.
    // The eye opens shut -> opening -> open (its cut bottom edge faded out in these copies).
    applePile: "art/apples/apple-pile.png", appleWhole: "art/apples/apple-whole.png", appleCore: "art/apples/apple-core.png",
    eyeArt: ["art/eye/giant-eye-shut.png", "art/eye/giant-eye-opening.png", "art/eye/giant-eye-open.png"],
    wallList: [...walls.edge, ...walls.inside, ...walls.columns, ...walls.push]
  };
  window.ASSETS = {
    calm: Object.assign({}, shared, { tint: null }),
    eye: Object.assign({}, shared, { tint: "rgba(36,63,102,0.10)" }),
    sprites: {
      shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
      shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
      shepStand: { frames: ["art/clean/shep-front.png"] },
      // Kelly's Boer goat (her picture and her breed): stand, walk, the bolt strip, the apple strip and the golden strut
      goatIdle: { frames: ["art/goats/goat-stand.png"] },
      goatWalk: { frames: ["art/goats/goat-walk-1.png", "art/goats/goat-walk-2.png"], fps: 7 },
      goatScared: { frames: ["art/goats/goat-bolt-2-startled.png"] },
      goatFaint: { frames: ["art/goats/goat-bolt-3-rears.png"] },   // Boer goats never faint (Kelly); kept only as the engine's fallback
      boltRears: { frames: ["art/goats/goat-bolt-3-rears.png"] },
      boltRun: { frames: ["art/goats/goat-bolt-4-leaps.png", "art/goats/goat-bolt-5-runs.png"], fps: 8 },
      appleEat: { frames: ["art/goats/goat-apple-1-eats.png", "art/goats/goat-apple-2-swallows.png", "art/goats/goat-apple-3-burps.png"], fps: 2.5 },
      goldTurn: { frames: ["art/goats/goat-golden-1.png"] },
      goldIdle: { frames: ["art/goats/goat-golden-2.png"] },
      goldWalk: { frames: ["art/goats/goat-golden-2.png", "art/goats/goat-golden-3.png", "art/goats/goat-golden-4.png", "art/goats/goat-golden-3.png"], fps: 7 },
      hera: { frames: ["art/clean/hera.png"] },
      peacock: { frames: ["art/clean/peacock.png"] }
    }
  };
})();
