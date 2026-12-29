// ============================================================
//  ASSET MAP  —  the Hera level, version 2 with Kelly's chibi art (Dec 29: "bring in Hera's level, but with the new chibi
//  art that I dropped in"). Everything but Hera, her peacock and the Boer goats is as in ../hera-v2/. One set of tiles for each half of the clock: "calm" and "eye" (the peacock's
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
    ground: { path: "orchard-path", on: { mud: "mud" } },   // the new floor pack (terrain/floors.js, Dec 28)
    fence: "art/stand-ins/gold-railing.png", shrine: "art/stand-ins/shrine.png", pen: "art/pen.png",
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
      // Kelly's chibi Boer goat (Figma "Greece", page "style": boer-goat-chibi 1 2:285984, boer-goat-chibi-walk-2-frame 1 68:8,
      // boer-goat-chibi-scared-3-frame 1 68:9: grazes, startled, bolts). All on one canvas height, feet on the bottom row.
      goatIdle: { frames: ["art/chibi/goat/boer-chibi-stand.png"] },
      goatWalk: { frames: ["art/chibi/goat/boer-chibi-walk-1.png", "art/chibi/goat/boer-chibi-walk-2.png"], fps: 6 },
      goatScared: { frames: ["art/chibi/goat/boer-chibi-scared-2-startled.png"] },
      goatFaint: { frames: ["art/chibi/goat/boer-chibi-scared-2-startled.png"] },   // Boer goats never faint (Kelly); kept only as the engine's fallback
      boltRears: { frames: ["art/chibi/goat/boer-chibi-scared-2-startled.png"] },   // startled: it stops where its bolt ends
      boltRun: { frames: ["art/chibi/goat/boer-chibi-scared-3-bolts.png"] },        // bolts (one picture)
      // STAND-INS until Kelly draws them (art/MANIFEST.md, "Stand-ins"): her grazing goat with her apples at its mouth, and
      // her standing and walking goat tinted gold in code
      appleEat: { frames: ["art/stand-ins/boer-chibi-apple-1-eats.png", "art/stand-ins/boer-chibi-apple-2-swallows.png", "art/stand-ins/boer-chibi-apple-3-burps.png"], fps: 2.5 },
      goldTurn: { frames: ["art/stand-ins/boer-chibi-gold-turning.png"] },
      goldIdle: { frames: ["art/stand-ins/boer-chibi-gold-stand.png"] },
      goldWalk: { frames: ["art/stand-ins/boer-chibi-gold-walk-1.png", "art/stand-ins/boer-chibi-gold-walk-2.png"], fps: 6 },
      // Kelly's chibi Hera (page "Hera · Pieces": hera-chibi 1 2:285755, hera-chibi-walk-2-frame 1 2:285754,
      // hera-chibi-jealous-power-up-5-frame 1 2:285752). god.js draws these at one scale (420 px = crown to sandal).
      hera: { frames: ["art/chibi/hera/hera-chibi-stand.png"] },
      heraWalk: { frames: ["art/chibi/hera/hera-chibi-walk-1.png", "art/chibi/hera/hera-chibi-walk-2.png"], fps: 3.5 },
      heraJealous: { frames: [1, 2, 3, 4, 5].map(n => "art/chibi/hera/hera-chibi-jealous-" + n + ".png") },
      // Kelly's chibi peacock (page "Hera · Pieces": hera-chibi-peacock-slow-walk-2-frame 1 2:285969,
      // hera-chibi-peacock-blink-3-frame 1 2:285970: tail eyes open, half, shut). One scale for both.
      peacock: { frames: ["art/chibi/peacock/peacock-chibi-fan-open.png"] },
      peacockWalk: { frames: ["art/chibi/peacock/peacock-chibi-walk-1.png", "art/chibi/peacock/peacock-chibi-walk-2.png"], fps: 2.5 },
      peacockFan: { frames: ["open", "half", "shut"].map(n => "art/chibi/peacock/peacock-chibi-fan-" + n + ".png") }
    }
  };
})();
