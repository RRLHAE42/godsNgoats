# Hephaestus level art, version 2

## Kelly's pieces from Figma "Greece" (cXOJouxRoPcuPFOIMucESh)

The Hephaestus Pieces page places three of Kelly's new walls and columns (Kelly, Dec 28: "Use the new walls and columns
throughout."). They are instances of her shared symbols, so the 160 x 160 exports already made from those same symbols for the
other version 2 levels were copied here (the Greece file's download links are blocked here, and one read-only export of these
pictures is larger than a single export call can return). That file was only read, never changed.

| file | Figma piece (node on the Hephaestus page; its symbol) | copied from | used for |
|---|---|---|---|
| walls/wall-brick.png | Shared / Brick wall (22:692693; 17:178009) | themis-v2/art/walls/ | the outside edge |
| walls/wall-redleaf.png | Shared / Red leaf wall (22:692681; 17:178055) | hera-v2/art/walls/ | every inside wall |
| walls/col-plain.png | Shared / Plain column (22:692846; 17:178119) | selene-v2/art/walls/ | X squares (picture 2 of 3) |

Their originals in the file are larger (Red leaf wall 352 x 368, Brick wall 339 x 357, Plain column 336 x 375 pixels); the game
draws a square at most 84 pixels on a computer, so 160 is enough for now.

Borrowed from Kelly's other art, as the design says:
- `pen.png`: Persephone / Pen, summer (7:24979), the same file as persephone/art/pen.png.
- `clean/shep-*.png`: Kelly's shepherd, copied from selene-v2/art/clean/ (originally persephone/art/clean/).
- The ground: Kelly's new floor pack (../terrain/floors.js and ../terrain/art/floors/), not a file here: Ash path for the
  workshop floor, Mud A for mud (in place of the shared Mud the design borrows), and Cooled lava under a fire grate while it is
  dark, Lava while it flames (AI assumption: the picks). The design's Workshop floor (22:692933) is still to make.

## The design's labeled placeholders (`standin/`, `push/`), until Kelly draws them

From the same page, exported as they are (labeled boxes, 160 x 160, read-only exports): Chain rail (22:692708) as
`standin/rail.png`, Chain rail, corner (22:692726) as `standin/railcorner.png` (exported, not used: the rail is drawn one square at
a time), Tool rack (22:692810) and Water barrel (22:692828) as `standin/rack.png` and `standin/barrel.png`, His forge (22:692858)
as `standin/forge.png`, Fire grate (22:692901) as `standin/grate.png`, Small furnace, the shrine (22:692951) as
`standin/furnace.png`, and the three slides Anvil on wheels (22:692747), Coal cart (22:692767) and Bronze crate (22:692787) as
`push/anvil.png`, `push/coal.png`, `push/crate.png`.

The map sketches (design: "use the sketch until then"), 250 x 254: Hephaestus / On the map: Hephaestus (22:692980) as
`standin/hephaestus.png`, Bronze bulls (22:693041) as `standin/bull.png`, Bronze goat (22:693072) as `standin/bronzegoat.png`,
Golden helpers (22:693100) as `standin/helper.png`. Speech faces for Hephaestus and the bull are cut from these sketches. The
sketches are drawn unmirrored (each has its name on a label). On the map: Murciana goat (22:693016) only shows Kelly's Persephone
goat, so it isn't used.

## The goat (`goat/`)

Hephaestus has no goat of his own yet (goats.md, Dec 28: "Murciana" is an AI suggestion with no picture), so Kelly's original
Persephone goat stands in, copied from `/mnt/project-files/greek-v2-for-app/goats/persephone/`: `goat-stand.png`,
`goat-walk-1.png`, `goat-walk-2.png`, `goat-scared.png`, `goat-faint.png`. No pose is missing for this level's rules (the design
asks for standing, walking 2 frames and fainting). A goat a golden helper carries shows the standing pose (the helper's
"carrying a goat" pose is still to draw).

Still to draw (from the Pieces page): Hephaestus standing with his cane, walking 1 and 2, hammering; the bronze bulls standing,
walking 1 and 2, breathing fire; the bronze goat standing, walking 1 and 2; the golden helpers standing, walking 1 and 2, carrying
a goat; the Murciana goat.

## Drawn in code

The hot metal on the anvil in the opening, the grate glow and flames, the bulls' fire, lanes and rings, the hammering sparks and
the floor shaking, the bronze goat's gold glow and wind-down ring, a helper's rest ring.
