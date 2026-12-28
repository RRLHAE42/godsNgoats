// ============================================================
//  ASSET MAP  —  the Pan level, version 2. One set of tiles for each half of the clock: "quiet" and "dance".
//  art/MANIFEST.md says where each file came from.
//  Kelly's art: her Pan page in "Gods and Goats – Persephone" (the same files as the Pan level, pan/art), and her goat wall
//  and fallen column from Figma "Greece" (art/walls/). Kelly (Dec 28): "Use the new walls and columns throughout."
//  Which picture goes on which square (design page A, "Which picture goes on which square"):
//   outside edge (row 0, row 6, the first and last column): Goat wall
//   inside walls: Hedge
//   X: 0 Fallen column, 1 Boulder; picture number = (column x 7 + row x 13 + (column x row) mod 5) mod 2, counting columns
//      and rows from 0 at the top left
//   m: mud while it's quiet; while the dance is on, "Mud becomes Dance floor"
//  Dance floor has no picture yet (design: "Pictures still to make, use the labeled placeholder until then: Dance floor"):
//  the labeled placeholder from the Pieces page stands in (art/dance-floor-standin.png).
//  The ground is the shared terrain pack's meadow path (AI assumption: its three takes, as Persephone version 2 has them)
//  and its mud.
//  The goats: Kelly (Dec 28): "we're going to do a different goat per god." Pan's own goat is Kelly's picture on her Pan page
//  (dark brown, acorn blanket, green scarf, pan pipes badge), from greek-v2-for-app/goats/pan (goats.md): goat-stand,
//  goat-walk-1, goat-walk-2, goat-scared, goat-faint, saved here as art/clean/goat-idle, goat-walk-a, goat-walk-b,
//  goat-scared, goat-faint. goats.md notes Cernunnos has the same goat; Pan keeps it.
// ============================================================
(() => {
  const walls = { edge: ["art/walls/goat-wall.png"], inside: ["art/hedge.png"], x: ["art/walls/fallen-column.png", "art/walls/boulder.png"] };
  const shared = {
    land: "meadow", floor: ["../terrain/art/meadow-path-1.png", "../terrain/art/meadow-path-2.png", "../terrain/art/meadow-path-3.png"],
    mud: "../terrain/art/mud.png", fence: "art/fence.png", pen: "art/pen.png", shrine: "art/shrine.png",
    honey: "art/honey-jar.png",   // Kelly's honey jar (made for Circe, saved Dec 28); for the honey pot in the opening (AI assumption)
    pond: { small: "art/pond-small.png", medium: "art/pond-medium.png", large: "art/pond-large.png" }, walls
  };
  window.ASSETS = {
    quiet: Object.assign({}, shared, { tint: "rgba(255,230,120,0)" }),
    dance: Object.assign({}, shared, { danceFloor: "art/dance-floor-standin.png", tint: "rgba(120,160,255,0.06)" }),
    sprites: {
      shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
      shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
      shepStand: { frames: ["art/clean/shep-front.png"] },
      goatIdle: { frames: ["art/clean/goat-idle.png"] },
      goatWalk: { frames: ["art/clean/goat-walk-a.png", "art/clean/goat-walk-b.png"], fps: 7 },
      goatScared: { frames: ["art/clean/goat-scared.png"] },
      goatFaint: { frames: ["art/clean/goat-faint.png"] },
      goatJig: { frames: ["art/clean/goat-walk-a.png", "art/clean/goat-idle.png", "art/clean/goat-walk-b.png", "art/clean/goat-idle.png"], fps: 8 },   // dancing on the spot (AI assumption: Kelly's walk and stand frames taking turns)
      goatSkip: { frames: ["art/clean/goat-walk-a.png", "art/clean/goat-walk-b.png"], fps: 11 },   // skipping along in the dance (AI assumption)
      pan: { frames: ["art/clean/pan.png"] },
      panWalk: { frames: ["art/clean/pan-walk-a.png", "art/clean/pan-walk-b.png"], fps: 3 },
      satyr: { frames: ["art/clean/satyr.png"] },
      satyrWalk: { frames: ["art/clean/satyr-walk-a.png", "art/clean/satyr-walk-b.png"], fps: 3 },
      satyrDance: { frames: ["art/clean/satyr-dance-1.png", "art/clean/satyr-dance-2.png", "art/clean/satyr-dance-3.png", "art/clean/satyr-dance-4.png", "art/clean/satyr-dance-5.png"], fps: 5 }
    }
  };
  // load the wall and pond pictures too (the engine loads every string in a tile set; these sit one level down)
  for (const s of ["quiet", "dance"]) window.ASSETS[s].pictures = [...walls.edge, ...walls.inside, ...walls.x, ...Object.values(shared.pond)];
})();
