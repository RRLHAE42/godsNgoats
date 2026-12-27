# Home screen + TV layer (Dec 27)

Kelly: "Can we make it so you can cast this to a TV if you're playing the phone version? And can you go ahead and make the PWA
wrapper at least for Apple so that we can uh, make it work from your phone?"

This folder holds everything the home screen version adds. No level file is edited in the repo.
When an upload folder is ready (menu and levels in `play/`), run this last, on that copy:

    node tools/make-app.mjs <upload copy>/play

The play folder holds the repo's game folders as they are: every level, `ph/`, `terrain/`, `nav.js`, `gods/` (the god menu),
`arcade/` (the front menu), `mahjong/` and `sudoku/`. Since Dec 27 (the arcade) the script itself puts `arcade/index.html` at
`play/index.html`, so `/play/` opens the front (Maze, Mahjong, Sudoku) and `/play/gods/` the god menu; `nav.js` needs no hand edit.
It copies this folder in, adds the head lines to every page, makes the edits below in each level's packaged copy, and writes
`sw.js` with a fingerprint of every file. It is safe to run twice, and it stops with a message if a level's line has changed.
An upload made without it loses the home screen version.

## Edits a level needs (the script makes them; merge them into the level files to drop that step)
In every `game.js` and in `ph/engine.js`:
1. `- (isPhone() ? 30 : 0)` becomes `- ((window.GNG_full && GNG_full()) ? 0 : isPhone() ? 30 : 0)`
2. `- (isPhone() ? 40 : 70)` becomes `- ((window.GNG_full && GNG_full()) ? 0 : isPhone() ? 40 : 70)`
3. before `VW = Math.min(W * T, Math.floor(wrapW));` add `if (window.GNG_fill) T = GNG_fill(T, W, H, wrapW, availH);`
4. every `Math.max(view / 2, Math.min(world - view / 2, v))` becomes `(window.GNG_cl ? GNG_cl(v, view, world, view === VW) : <the same>)`
5. `mx = VW - mw - 8, my = 8` becomes `mx = VW - mw - 8 - (window.GNG_INSET || 0), my = 8` (also in `athena/god.js`, `- 8, my = 8`)

## Choices (AI assumption, all of them)
- Saved on the phone: menu and how-to on the first visit (2.6 MB); a level's page, code and pictures the first time it opens
  (2.3 to 6.3 MB each, shared pictures counted once). Not the whole game (about 41 MB) up front.
- Pages and code come from the network first (5 s, then the saved copy), pictures from the phone first.
- The maze fills the phone's screen in the browser too, not only from the home screen.
- The screen stays awake while a level is being played (home screen apps: iOS 18.4 and later).
- Status bar is `black`, not `black-translucent`: on iOS 26 and 27 the see-through one leaves a dead strip (WebKit bugs 301994, 313800).
- TV reminder (iPhone only): when a level opens on an upright screen, a strip above the level's card says to turn the rotation lock
  off and the phone sideways. Over a running maze it stays 12 seconds. It goes once the screen turns; Close keeps it away until the
  game is closed. Nothing waits on it. If a home screen game opened sideways is missing a strip at the top (WebKit bug 336512,
  iOS 27.3), the same box says to turn the phone upright and back.
- Icons and opening pictures come from her logo (`tools/make-icons.py`).

## What an iPhone can't do (checked Dec 27)
- No cast button for a web game. Google's Cast kit isn't supported in Chrome on iPhone; AirPlay doesn't take a live canvas
  picture (WebKit bug 281693). Mirroring the whole screen is the way.
- No forced sideways: Safari ignores the manifest's `orientation`, so it isn't set, and iPhones have no Fullscreen API or
  orientation lock (MDN data). The level turns itself if rotation is locked,
  but a mirrored TV then shows an upright picture, so rotation lock has to be off for TV.
- No full 16:9: a mirrored iPhone keeps its own shape (about 19.5:9), so there are strips above and below on the TV.

## Zipping an upload folder
Always zip with `tools/make-zip.sh <site-folder> <out.zip>`: it puts index.html and play/ at the top of the zip and fails otherwise (an outer folder in the zip gives a blank page from the home screen).
