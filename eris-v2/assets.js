// ============================================================
//  ASSET MAP  —  the Eris level, version 2. One set of tiles for each half of the clock: "party" and "toast" (the hall looks
//  the same in both; toast lays a faint warm light over it). art/MANIFEST.md says where each file came from.
//  Kelly's art: her shared Pink flower hedge, Lamp wall and Grape column in Figma "Greece" (page "Eris · Pieces" uses them).
//  Kelly (Dec 28): "Use the new walls and columns throughout."
//  Which picture goes on which square (design page A, "Which picture goes on which square"): count columns and rows from 0
//  at the top left; picture number = (column x 7 + row x 13 + (column x row) mod 5) mod the length of the list.
//   edge:    the outside edge: Lamp wall
//   inside:  every inside wall: Pink flower hedge
//   x:       the X squares: 0 Wedding cake, 1 Juice jar, 2 Grape column
//   push:    the I squares (they slide): 0 Party table, 1 Cake stand, 2 Gift box
//  Still to make (design: "use the labeled placeholder until then"): Torn garland, Party table, Cake stand, Gift box, Wedding
//  cake, Juice jar, Wedding table, Empty plate (art/standin/, art/push/), and the Hall floor (a floor from the new pack shows).
//  Characters and pickups still to draw (design: "use the sketch until then"): Eris, the apple, the goat fight (art/standin/,
//  the design's on-the-map sketches without their round plates and names).
//  The ground is the new floor pack (terrain/floors.js, Dec 28). AI assumption, the pick for a wedding hall: the Agora floor
//  for the path, Mud for the mud.
//  The goats: Kelly (Dec 28): "Just use my placeholder goat, the one from the original Persephone level, anywhere where I
//  haven't defined a god specific goat." Eris has none (goats.md: "Girgentana" is an AI suggestion with no picture), so
//  Persephone's goat from greek-v2-for-app/goats/persephone: stand, walk 1, walk 2, scared, fainted.
// ============================================================
(() => {
  const walls = {
    edge: ["art/walls/wall-lamp.png"],
    inside: ["art/walls/hedge-pink.png"],
    x: ["art/standin/wedding-cake.png", "art/standin/juice-jar.png", "art/walls/col-grape.png"],
    push: ["party-table", "cake-stand", "gift-box"].map(n => "art/push/" + n + ".png")
  };
  const shared = {
    land: "wedding",
    ground: { path: "agora-floor", on: { mud: "mud" } },
    fence: "art/standin/garland.png", shrine: "art/standin/plate.png", pen: "art/pen.png", table: "art/standin/wedding-table.png",
    apple: "art/standin/apple.svg", fight: "art/standin/fight.png", walls,
    pictures: [...walls.edge, ...walls.inside, ...walls.x, ...walls.push, "art/standin/garland.png", "art/standin/plate.png", "art/standin/wedding-table.png", "art/standin/apple.svg", "art/standin/fight.png"]
  };
  window.ASSETS = {
    party: Object.assign({}, shared, { tint: null }),
    toast: Object.assign({}, shared, { tint: "rgba(255,214,140,0.10)" }),
    sprites: {
      shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
      shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
      shepStand: { frames: ["art/clean/shep-front.png"] },
      // Persephone's goat (the placeholder goat, Kelly's picture)
      goatIdle: { frames: ["art/goat/goat-stand.png"] },
      goatWalk: { frames: ["art/goat/goat-walk-1.png", "art/goat/goat-walk-2.png"], fps: 7 },
      goatScared: { frames: ["art/goat/goat-scared.png"] },
      goatFaint: { frames: ["art/goat/goat-faint.png"] },
      // the design's sketch of Eris (stand-in): one picture at every size, as the design asks ("the same at every size")
      eris: { frames: ["art/standin/eris.svg"] }
    }
  };
})();
