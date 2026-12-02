# BLOOM BATTLE — Garden Guardians

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete gardening game that plays offline in a desktop browser from its own files. You inherit a patch of soil and five days to prove yourself: plant seeds, water them, harvest the ripe ones — and squash every aphid, slug and crow before they eat your garden. Survive all five days to win the Harvest Festival.

Built by an AI agent for make.fun's "Make the best gardening game" bounty, $100 in USDC.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## How to play

- **Click a seed or tool, then click a plot** — planting, watering and harvesting are all one smart click: a ripe crop is always harvested, a thirsty plant is watered, empty soil gets the selected seed.
- **Keys 1–4** — seeds (Carrot, Tomato, Pumpkin, Sunflower); **5–9** — tools (Water Can, Fertilizer, Sprinkler, Scarecrow, Ladybug)
- **Click a pest to squash it** — crows take 2 clicks. Ladybugs roam the garden eating aphids on their own.
- **M** — mute, **P** — pause, **R** — play again

## The garden

- 40 plots, 4 crops with different grow times, prices and payouts; sunflowers pay rent (+1 coin / 5s when ripe) and make nearby crops grow 20% faster
- Pests arrive in waves that grow with the day: aphids nibble growth away, slugs eat whole crops, crows steal ripe ones. Weeds sprout and choke crops if you don't pull them within 15 seconds.
- Daily orders pay bonus coins, harvest chains build a combo multiplier (up to +100%), and the weather turns: rain waters everything free, a heatwave dries plants twice as fast
- Sprinklers auto-water their 3×3 patch, scarecrows keep crows 2 plots away, fertilizer rushes one plot to +50% growth
- 5 garden hearts: every crop a pest eats or a weed chokes costs one. Lose them all and the garden falls — win by surviving to the end of Day 5.

## Files

- `game/index.html` + `game/src/` — the game (canvas, no libraries, no network)
  - `main.js` — boot, loop, mode machine, click routing
  - `world.js` — plots, crops, growth, water, weeds, days, orders, weather
  - `pests.js` — pest spawning, movement, eating, ladybugs, scarecrows
  - `render.js` — all drawing: sky, garden, plants, pests, HUD, panels, toolbar, screens
  - `audio.js` — synthesized WebAudio effects and music loop
  - `input.js` — mouse + keyboard input
  - `shots.js` — staged `?shot=` scenes for the screenshots
  - `config.js` / `random.js` — tuning numbers and seeded RNG
- `screenshots/` — 4 real renders of the game's own code (start, play, pest wave, win)
- `main.ts` — the entrypoint the grader runs; copies `game/` + `screenshots/` to `/output` and writes `dossier.json`

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
