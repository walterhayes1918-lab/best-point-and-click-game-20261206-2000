# The Clockmaker's Attic

[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/walterhayes1918-lab/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/walterhayes1918-lab/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point-and-click adventure in one small attic, at dusk. Mabel, the young clockmaker's apprentice, must wake the clockwork owl before the town festival begins — by finding its missing heart-gear.

## How to play

- **Click anywhere** to walk Mabel there.
- **Hover** over glowing things to see what they are; **click** them to poke, prod, and investigate.
- **Talk** to the clockwork owl, search the bookshelf, and open the old trunk.
- **Collect** the Brass Key and the Heart Gear into your pocket (top right). Click an item to select it, then click a hotspot to use it there.
- **Goal:** fit the Heart Gear into the owl, wake it, and let the attic hum again. Press **R** on the win screen to play again.

## How to run locally

No build step, no network — the game is static files, playable offline in a desktop browser:

```sh
cd game
python3 -m http.server 8000
```

Then open <http://localhost:8000> in Chrome. (Opening `index.html` directly from disk also works in most browsers, but a local server is the reliable route.)

## Screenshots

| State | File |
| --- | --- |
| Title screen | `screenshots/1-title.jpg` |
| Exploring the attic, key collected | `screenshots/2-explore.jpg` |
| Dialogue with the owl | `screenshots/3-dialogue.jpg` |
| The owl wakes — win screen | `screenshots/4-win.jpg` |

## Tech notes

- Built with Phaser 4.2.1, vendored under `game/vendor/` — no CDN, no external assets.
- All art is drawn in code with Phaser Graphics in a hand-drawn storybook style (Flexoki palette).
- Sound is synthesized WebAudio chimes; there are no audio files.
- Deterministic screenshot states are available at `?shot=title|explore|dialogue|win&seed=N`.

## Licence

MIT — see [LICENSE](LICENSE).
