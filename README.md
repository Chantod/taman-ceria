# taman-ceria

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Chantod/taman-ceria/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Chantod/taman-ceria/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Taman Ceria — a complete gardening game that plays offline in a desktop browser from its own files. Tend four garden beds through four seasons (Semi, Panas, Gugur, Dingin): buy seeds, plant them, water the soil, chase off aphids, and harvest at the right moment. Every crop pays off on its own schedule — Wortel Jingga is quick but cheap, Jagung Emas takes five days but pays Rp45 — and a crop harvested in its favourite season earns a bonus, so each day is a real choice between what to plant now and what the season rewards. Rain waters everything for free; a dry plot grows slowly. Reach Rp500 earned in 40 days for the Panen Raya celebration.

Everything is drawn in code on one canvas — the beds, the crops at five growth stages, Sari the gardener with her watering can — with small synthesised WebAudio sounds and no network request.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

## How to play

- **Click a seed card** to pick it (click again to buy more), then click an empty plot to plant.
- **Click a plot** with the watering can (W) to water it — watered soil grows 2.5× faster.
- **Click a glowing crop** with the harvest basket (H) to harvest and earn coins.
- **Click a pest** to squash it before it slows growth and cuts the harvest price.
- **Akhiri Hari** (or Space) ends the day: crops grow, weather rolls, pests may appear.
- Keys: `1–5` pick a seed · `W` water · `H` harvest · `X` remove a plant · `Space` end day · `M` mute · `R` restart after the season ends.

## Layout

- `game/index.html` — the page; `game/src/main.js` — loop and wiring
- `game/src/config.js` — crops, seasons, economy tuning
- `game/src/world.js` — rules: planting, watering, growth, pests, weather, harvest
- `game/src/render.js` — all drawing: calendar, beds, crops, gardener
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesised sound effects
- `game/src/shots.js` — deterministic scenes for the screenshots (`?shot=start|play|harvest|end`)
- `game/src/random.js` — seeded RNG
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — real renders of the game's own code in a browser

---

<sub>Entered on [make.fun](https://make.fun/?ref=&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
