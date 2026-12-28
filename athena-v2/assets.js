// ============================================================
//  ASSET MAP  —  the Athena level, version 2. One set of tiles for each half of the clock: "dark" and "owl" (owl light).
//  art/MANIFEST.md says where each file came from.
//  Kelly's art: her Athena pieces and the new walls and columns in Figma "Greece" (Athena · Pieces, Shared pieces), and her
//  Athena, owl and angora goat drawings from her Athena page in "Gods and Goats – Persephone" (art/clean/, art/goat/).
//  Kelly (Dec 28): "Use the new walls and columns throughout."
//  Which picture goes on which square (design page A, "Which picture goes on which square"): count columns and rows from 0 at
//  the top left; picture number = (column x 7 + row x 13 + (column x row) mod 5) mod the length of the list.
//   edge:    the outside edge (row 0, row 6, the first and last column): Greek key wall
//   inside:  every other # : olive hedge
//   x:       the X squares, in the design's order (looms, owl and olive columns, lady columns)
//   webbed:  the Z squares. AI assumption (the design names no order): the one nearest Arachne is the purple web loom, the
//            others her webbed loom.
//   weave:   W shut and V shut: the goat loom ("Owl light: W: Goat loom becomes Loom slot; V: Loom slot becomes Goat loom")
//  Still to make, the design's labeled placeholders stand in (art/standin/): dry stone wall (fence), loom slot, Gorgon
//  statue, Arachne's web, agora floor, olive tree, shrine; and the sketches for the olive sapling, owl feather and Arachne.
// ============================================================
(() => {
  const W = "art/walls/";
  const walls = {
    edge: [W + "wall-greekkey.png"],
    inside: [W + "hedge-olive.png"],
    x: ["loom", "col-owl-olive", "loom-empty", "loom-half", "col-lady", "loom-owl", "loom-athena", "col-owl-olive", "loom-goat", "loom-nightowl", "col-lady"].map(n => W + n + ".png"),
    webbed: W + "loom-webbed.png", purple: W + "loom-purpleweb.png", weave: W + "loom-goat.png"
  };
  const S = "art/standin/";
  const shared = {
    land: "grove", floor: ["art/meadow-path.png"], mud: "art/mud.png", pen: "art/pen.png", marble: "art/marble.png",
    fence: S + "fence.png", shrine: S + "shrine.png", slot: S + "loomslot.png", gorgon: S + "gorgon.png", web: S + "web.png",
    agora: S + "agora.png", tree: S + "olivetree.png", sapling: S + "sapling.png", feather: S + "feather.png", arachne: S + "arachne.png",
    walls, wallList: [...walls.edge, ...walls.inside, ...walls.x, walls.webbed, walls.purple, walls.weave]
  };
  window.ASSETS = {
    dark: Object.assign({}, shared, { icon: "art/clean/owl-1.png", tint: null }),
    owl: Object.assign({}, shared, { icon: "art/clean/owl-4.png", tint: "rgba(255,214,120,0.06)" }),
    sprites: {
      shepWalk: { frames: ["art/clean/shep-walk-1.png", "art/clean/shep-walk-2.png"], fps: 6 },
      shepBack: { frames: ["art/clean/shep-back-a.png", "art/clean/shep-back-b.png"], fps: 6 },
      shepStand: { frames: ["art/clean/shep-front.png"] },
      // the angora goats (Kelly's). No adult walk is drawn: the stand with a little hop stands in (AI-made). Scared is her
      // startled frame. Adults never faint (Kelly's rule); the faint is only for safety.
      goatIdle: { frames: ["art/goat/angora-stand.png"] },
      goatWalk: { frames: ["art/goat/angora-stand.png", "art/goat/angora-hop.png"], fps: 7 },
      goatScared: { frames: ["art/goat/bleat-1.png"] },
      goatFaint: { frames: ["art/goat/kid-faint.png"] },
      angoraStone: { frames: ["art/goat/angora-stone.png"] },
      bleat1: { frames: ["art/goat/bleat-1.png"] }, bleat2: { frames: ["art/goat/bleat-2.png"] }, bleat3: { frames: ["art/goat/bleat-3.png"] },
      bleat4: { frames: ["art/goat/bleat-4.png"] }, bleat5: { frames: ["art/goat/bleat-5.png"] },
      // the kids (Kelly's walk). Idle and scared are her walk frames; a fainted kid is the original Persephone goat's faint
      // (the placeholder goat) until a kid faint is drawn; stone is AI-made from her kid.
      kidIdle: { frames: ["art/goat/kid-2.png"] },
      kidWalk: { frames: ["art/goat/kid-1.png", "art/goat/kid-2.png"], fps: 6 },
      kidScared: { frames: ["art/goat/kid-1.png"] },
      kidFaint: { frames: ["art/goat/kid-faint.png"] },
      kidStone: { frames: ["art/goat/kid-stone-small.png"] },
      athena: { frames: ["art/clean/athena.png"] },
      athenaWalk: { frames: ["art/clean/athena-walk-1.png", "art/clean/athena-walk-2.png"], fps: 3 },
      athenaWait: { frames: ["art/clean/athena-wait.png"] },
      power1: { frames: ["art/clean/athena-power-1.png"] }, power2: { frames: ["art/clean/athena-power-2.png"] },
      power3: { frames: ["art/clean/athena-power-3.png"] }, power4: { frames: ["art/clean/athena-power-4.png"] },
      power5: { frames: ["art/clean/athena-power-5.png"] },
      owlFly: { frames: ["art/clean/owl-1.png", "art/clean/owl-2.png"], fps: 4 },
      owlBeam: { frames: ["art/clean/owl-4.png"] }, owlGlow: { frames: ["art/clean/owl-3.png"] }, owlHome: { frames: ["art/clean/owl-5.png"] }
    }
  };
})();
