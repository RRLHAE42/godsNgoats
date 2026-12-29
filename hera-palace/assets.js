// ============================================================
//  ASSET MAP for Hera's palace: the one place to skin it. art/MANIFEST.md says where each picture came from.
//  Kelly's own (cut out, never redrawn): the palace walls, both columns, all six vases and the broken pile, her chibi Boer goats, Hera,
//  the peacock, the shepherd, the carrot. First versions by Claude, for her to react to or redraw: apple hedges, moving wall, shrine,
//  spring, throne, doors, floor, railing, gate, pen, jug, perch, apple, jealous flames.
//  Stand-ins until Kelly draws them (labeled "stand-in" when ?notes=1): the golden statue and the goat turning gold (her goat recolored),
//  the goat eating an apple (her grazing goat), the peacock screaming (her peacock with sound rings).
// ============================================================
if (window.FLOORS) FLOORS.preload(["orchard-path", "mud"]);
window.ASSETS = {
  ground: { path: "orchard-path", on: { mud: "mud" } },
  palaceFloor: "art/floors/palace-floor.png",   // 40 by 7 squares, one slab, laid once from the top left corner
  // the espalier apple hedge: north east south west (1 = joins on that side), then a, b or c (where the apples hang)
  hedge: Object.fromEntries(Array.from({ length: 16 }, (_, n) => n.toString(2).padStart(4, "0")).map(k => [k, ["a", "b", "c"].map(v => `art/hedge/${k}-${v}.png`)])),
  walls: {
    brick: "art/walls/plain-brick.png", torch: "art/walls/torch.png", feather: "art/walls/feather-band.png", crown: "art/walls/crown-niche.png", peacock: "art/walls/peacock.png",
    appleNiche: "art/walls/apple-niche.png", appleFrieze: "art/walls/apple-frieze.png", rough: "art/walls/rough-stone.png", key: "art/walls/gold-key-band.png",
    column: "art/walls/column-flowers.png", flame: "art/walls/column-flames.png",
    moving: "art/walls/moving-wall.png", movingBroken: "art/walls/moving-wall-smashed.png", shrine: "art/walls/shrine.png", spring: "art/walls/spring.png", throne: "art/walls/throne.png", doors: "art/walls/doors.png", perch: "art/peacock/perch.png"
  },
  // where a piece starts against its block, and its size, in pixels of a 192 px block: [left, top, width, height] (columns stand 1.3 blocks tall)
  box: { column: [2, -62, 187, 250], flame: [-1, -62, 193, 250] },
  vases: ["art/vases/1-peacock.png", "art/vases/2-apples.png", "art/vases/3-crown.png", "art/vases/4-greek-key.png", "art/vases/5-lily.png", "art/vases/6-feathers.png"],
  vaseBroken: "art/vases/broken-pile-and-pedestal.png", vaseBurst: "art/vases/burst-overlay.png",
  // her jealous flames over a torch or a column's bowls: [across, down, size] in blocks; foot = the flame's foot in the picture
  flame: { frames: ["art/flame/flame-1.png", "art/flame/flame-2.png", "art/flame/flame-3.png"], foot: [145, 239], torch: [[.49, .36, 1]], column: [[.22, .02, .8], [.79, .02, .8]] },
  pen: { floor: "art/pen/floor.png", across: "art/pen/fence-across.png", up: "art/pen/fence-up.png", cornerTop: "art/pen/corner-top.png", cornerBottom: "art/pen/corner-bottom.png",
    gate: ["art/pen/gate-1.png", "art/pen/gate-2.png", "art/pen/gate-3.png"] },
  items: { apple: "art/items/apple.png", jugEmpty: "art/items/jug-empty.png", jugFull: "art/items/jug-full.png" },
  sprites: {
    shepWalk: { frames: ["art/shepherd/shep-walk-1.png", "art/shepherd/shep-walk-2.png"], fps: 6 },
    shepBack: { frames: ["art/shepherd/shep-back-a.png", "art/shepherd/shep-back-b.png"], fps: 6 },
    shepStand: { frames: ["art/shepherd/shep-front.png"] },
    // Kelly's chibi Boer goat
    boerIdle: { frames: ["art/goats/stand.png"] }, boerWalk: { frames: ["art/goats/walk-1.png", "art/goats/walk-2.png"], fps: 7 },
    boerScared: { frames: ["art/goats/startled.png"] }, boerBolt: { frames: ["art/goats/bolting.png"] }, boerCharge: { frames: ["art/goats/charging.png"] }, boerDazed: { frames: ["art/goats/dazed.png"] },
    boerHits: { frames: ["art/goats/hits-peacock-vase.png"] },
    boerEat: { frames: ["art/goats/head-down.png"], standIn: true }, boerTurning: { frames: ["art/stand-ins/turning-gold.png"], standIn: true }, boerGold: { frames: ["art/stand-ins/golden-statue.png"], standIn: true },
    heraStand: { frames: ["art/hera/stand.png"] }, heraWalk: { frames: ["art/hera/walk-1.png", "art/hera/walk-2.png"], fps: 4 },
    heraJealous: { frames: ["art/hera/jealous-1.png", "art/hera/jealous-2.png", "art/hera/jealous-3.png", "art/hera/jealous-4.png", "art/hera/jealous-5.png"] },
    birdFan: { frames: ["art/peacock/eyes-open.png", "art/peacock/eyes-half.png", "art/peacock/eyes-shut.png"] }
  },
  // how tall each one stands, in blocks (measured on Kelly's maps page; every goat pose at the standing goat's scale: 208 px = 1.1 blocks)
  tall: { goat: { boerIdle: 1.1, boerWalk: 1.1, boerScared: 1.227, boerBolt: 1.047, boerCharge: .878, boerDazed: 1.095, boerEat: .84, boerTurning: 1.1, boerGold: 1.1, boerHits: 1.163 },
    vase: 1.58, vaseBroken: .74, hera: 1.6, heraJealous: 2.6, perch: 1.1, perchTop: .8, bird: 1.2 }
};
