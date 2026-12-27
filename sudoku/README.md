# Goat Sudoku (Dec 27, first rough playable)

Kelly (voice, Dec 27): "we have to add a Sudoku level. Where you take each type of goat and you put little blankets on them with the
numbers. And you build the boards. So that you fill in the numbers. And when you fill in the number, it appears in the form of a goat...
you're like basically lining them all up, and you can like drag them around... make it a fun take on Sudoku and puzzling." Then: "goats
with blankets for numbers with a fun haptic way to move them around", and a deep number of puzzles.

Everything below is an AI assumption unless it's in her words above.

- One goat type per number: 1 Fainting (Persephone), 2 Angora (Athena), 3 Night (Ah Puch), 4 Nubian (Sobek), 5 Mountain (Tapio), 6 Bone (Hades),
  7 Oak (Pan), 8 Ember (Hades), 9 Boer (STAND-IN, a recolored gray goat).
- Easy 4 goats (100 puzzles), Medium 6 goats (300), Hard 9 goats (600). Every one has exactly one answer and needs no guessing.
- Two of the same goat in a row, column or pen butt heads; goats with a fainted picture fall over. A goat that breaks no rule but is in the
  wrong spot isn't pointed out unless you press Help. No timer, no score.
- Drag a goat in, to another spot, onto another goat (they swap) or off the board. Or tap a spot, then a goat; or a goat, then spots.
  Tapping the same goat again takes it out. Maybe = pencil marks. Undo also undoes Restart.
- Feel: the goat hangs from the finger, swings, is pulled toward the spot under it, squashes when it lands; a bleat per goat, a tick per spot,
  a thud. Android phones also buzz. iPhones let no web page do that on a drag: no Vibration API up to Safari 27.3 (caniuse, Dec 27), and the
  switch trick answers only a direct tap since iOS 26.5. A store app version could have real haptics.
- God boards (Kelly, Dec 27: "Yes, add god boards"): 32 gods in 16 packs, the same set as mahjong, picked with the Board button. Meadow is the first
  board and belongs to no god. god-boards.js, art/board and art/gods are copies from the mahjong branch, which owns them (portraits made smaller).
  look.js turns each into a Sudoku board: the god's hedge round the pens, the god's ground behind, pale spots so goats and numbers read.
- Living religions, as in mahjong: Hindu has no board; the nine other packs waiting on a sensitivity reader open in the test build with a mark.
  They must not go live before that. The marks follow MJ_SHOW_STATUS in god-boards.js; the packs' reader flags are in look.js (PACKS).
- Stand-in boards (no god art yet): Ra, Isis, Set, Dumuzi, Enki.

## Files
index.html, sudoku.css, sudoku.js (rules, dragging, feel), look.js (colors, goats, blankets, their lines), god-boards.js (the god boards), levels.js (the puzzles, made by
`node tools/sudoku-boards.mjs`, checked by `node tools/sudoku-check.mjs`), art/clean (made by `python3 tools/sudoku-art.py`).
Progress is kept in the browser under `gngSudoku1`.

## To add it to the game's menu
1. gods/index.html: `{ lofi: true, id: "sudoku", name: "Goat Sudoku", art: "sudoku/art/clean/sudoku-goat-1.png", text: "..." }`
2. nav.js: `["sudoku", "Goat Sudoku", "sudoku-goat-1", 1]`. The page already loads nav.js, whose Menu button shows on the start page.
3. tools/make-app.mjs needs no change: levels.js marks it as a level, and there is no game.js for it to edit.

## For Kelly to draw
The Boer goat (9); one blanket shape (the number stays live text); fainted poses for 2, 3, 4, 5 if those should faint too;
if wanted, a board of her own: pen floor, rail, post.
