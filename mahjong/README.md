# Mahjong (Dec 27)

Kelly (voice, Dec 27): "the Mahjong level is all the art across all the worlds done in nice tiles... you can basically pick which god's board
you're using. And then use the packs for that... So this is like the whole arcade."

Solo tile matching with a board per god, grouped by culture pack. AI assumptions: solo and not the four-player game, the three
shapes, four of each picture in a deal, blocked tiles shaded, a goat trotting home for each pair, no clock and no sound.

| File | What it holds |
|---|---|
| `boards.js` | **The god board styles, on their own** (`window.MJ_BOARDS`): pack, god, edge, ground, deep colour, back colour, art status. Any game can load it; it knows nothing about mahjong. |
| `art/board/`, `art/gods/` | The edge and ground pictures that `boards.js` names (112 px, repeat), and the 27 portraits |
| `tiles.js`, `art/tiles.webp` | The 101 tile pictures: names, god, pack; 176 px each on one sheet, 11 across |
| `logic.js` | The rules, no drawing |
| `game.js`, `index.html` | The page: board picker, table, "See every tile" |
| `tools/pieces.py`, `tools/make-tiles.py` | Which picture is cut from where; makes all the art above |
| `tools/check.cjs` | Every deal can be cleared, every stuck board has a way on |

## Drawing a god board in another game
Repeat `art/board/<edge>.png` round the rim, `art/board/<ground>.png` on the table, lay `deep` over the ground at 74%, and use `back` for the
pieces' backs. Portrait: `art/gods/<id>.png` (none when `art` is `"standin"`). `ground()` in `game.js` is the drawing code.

## Living religions
Kelly wants sensitivity readers before those packs go out. Hindu has no board and no tile here. The other packs that the plan marks
"yes, read first" open in this test build with a mark, and their tiles are dealt only on their own boards. So the Greek, Egyptian, Mesopotamian,
Celtic, Finnic, Norse and Slavic boards never show them. When a pack is read, set its last number to 0 in `PACKS` (`tools/pieces.py`).

## For the arcade menu
Open `mahjong/`. `mahjong/#hades` opens straight on that board. `Boards` in the game comes back to the picker. The picker has no link to the
main menu yet: add it when the menu exists. `tools/make-app.mjs` only takes folders that have a `levels.js`, so it needs a line for this folder.
