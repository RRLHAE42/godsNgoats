# Mahjong (Dec 27)

Kelly (voice, Dec 27): "the Mahjong level is all the art across all the worlds done in nice tiles... you can basically pick which god's board
you're using. And then use the packs for that... So this is like the whole arcade."

Kelly (voice, Dec 27, after the second test page): "The art in each board should be from that god's level only."

Solo tile matching with a board per god, grouped by culture pack. A board deals only that god's own pictures, on that god's own ground. AI assumptions:
solo and not the four-player game, the three shapes, blocked tiles shaded, the god's own goat trotting home for each pair, no clock and no sound.

| File | What it holds |
|---|---|
| `boards.js` | **The god board styles, on their own** (`window.MJ_BOARDS`): pack, god, edge, ground, deep colour, back colour, art status. Any game can load it; it knows nothing about mahjong. |
| `art/board/`, `art/gods/` | `edge-<god>.png` and `ground-<god>.png` (112 px, repeat) for the 12 gods with a drawn level, and the 27 portraits |
| `tiles.js`, `art/tiles/<god>.webp` | The 491 tile pictures, one sheet a god: name, god, place `n` on the sheet; 176 px each, 6 across |
| `art/run/<god>.png` | The god's goat (or llama), two frames. A god with none gets gold sparks |
| `logic.js` | The rules, no drawing |
| `game.js`, `index.html` | The page: board picker, table, "See every tile" |
| `tools/pieces.py`, `tools/make-tiles.py` | Which picture is cut from where, listed under the one god it belongs to; makes all the art above |
| `tools/check.cjs` | Nothing borrowed, every deal can be cleared, every stuck board has a way on |

## Which pictures a board has
- **A drawn level (12 gods, 17 to 26 pictures):** its characters, goats, monsters, walls, plants, ponds and floors. A picture that several levels share, like a terrain
  square, is there only when that god's level uses it.
- **A portrait only (15 gods, 10 to 13 pictures):** details cut from Kelly's one drawing of that god. Plain board.
- **No art yet (Ra, Isis, Set, Dumuzi, Enki, 9 to 11 pictures):** the AI sketches from the god's own "Draw list v2" in Figma, coloured. Plain board.

Easy needs 12 pictures, Medium 18 and Hard 27 to show each one four times. A god with fewer repeats them evenly, always in twos.
To add pictures for a god, add lines under that god in `tools/pieces.py` and run `make-tiles.py`; the game picks them up.

## Drawing a god board in another game
Repeat `art/board/<edge>.png` round the rim, `art/board/<ground>.png` on the table, lay `deep` over the ground at 74%, and use `back` for the
pieces' backs. **`edge` and `ground` are `null` for the 20 gods with no level art**: draw a plain rim (`back`, a quarter darker) and a plain table (`deep`).
Portrait: `art/gods/<id>.png` (none when `art` is `"standin"`). `ground()` in `game.js` is the drawing code.

## Living religions
Kelly wants sensitivity readers before those packs go out. Hindu has no board and no tile here. The other packs that the plan marks
"yes, read first" open in this test build with a mark. No god's tiles show on another god's board. When a pack is read, set its last number to 0 in
`PACKS` (`tools/pieces.py`) and run `make-tiles.py`.

## For the arcade menu
Open `mahjong/`. `mahjong/#hades` opens straight on that board. `Boards` in the game comes back to the picker. The picker has no link to the
main menu yet: add it when the menu exists. `tools/make-app.mjs` only takes folders that have a `levels.js`, so it needs a line for this folder.
