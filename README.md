# Gods and Goats

A browser maze game set in a world of Greek myths. You herd a god's flock through themed mazes, but the flock is fainting goats: scare them and they keel over.

This build is a gray-box prototype of the first maze. Artwork gets skinned in through `assets.js`, the one place every tile and sprite comes from.

## Play

Open `index.html` in a browser. Arrow keys on desktop; tilt or drag to steer on a phone. Phone tilt needs the game served over HTTPS on its own page.

## Hosting

It's a static site with no build step. On Cloudflare Pages:

- Framework preset: None
- Build command: (leave empty)
- Build output directory: `/`

## Files

- `index.html`: the page
- `game.js`: game loop, goats, controls
- `levels.js`: maze layouts
- `assets.js`: asset map for skinning the art
