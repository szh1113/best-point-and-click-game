# best-point-and-click-game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/szh1113/best-point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/szh1113/best-point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

The Gloaming Lantern is a complete original point-and-click adventure. Pippa Fernwhistle, the lamp-lighter's apprentice of Brindlewick, must relight the great Gloaming Lantern before the Silverwing moth migration passes at moonrise: find a moth biscuit under the flowerpot, unlock the teashop with the brass key, win Old Tobin's help (he remembers kindness — and a spare wick), oil the lantern and strike a spark with the flint.

Every pixel is drawn in code — the dusk square, the teashop, the lantern post, Pippa and Old Tobin, the fluttering moths — with clickable hotspots, a dialogue system with choices, an inventory satchel, hints and a win state. No network, no libraries, no build step: plain Canvas 2D and vanilla JavaScript, deterministic from a fixed seed.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No network, no downloads, no build step. Or open `game/index.html` directly from the files.

- **Click the scene** to explore, talk and examine — hover a hotspot to see its name
- **Click an item** in Pippa's satchel, then click where to use it (keys **1–5** pick items)
- **H** hint, **R** restart, **M** mute, **Esc** put an item away
- Light the lantern: biscuit → key → Tobin → oil → flint (the spare wick is a bonus that brightens the ending)

## Layout

- `game/` — the game itself: `index.html` plus `src/` modules (config, seeded random, state/puzzle logic, canvas painting, input/sound, screenshot presets), plain Canvas 2D, no libraries, no network requests
- `main.ts` — the entry program (Node 22): hands `game/` and `screenshots/` in as `/output/dossier.json`
- `screenshots/` — four real renders of the game: opening, talking to Tobin, the oiled lantern, and the lit lantern
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

---

<sub>Entered on [make.fun](https://make.fun/?ref=0pgvyg2y&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
