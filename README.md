# Emberlake 🎣

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
![rank](https://make.fun/badge/best-fishing-game-20261213-1200/jayhai/emberlake-fishing-game/rank.svg)
![reward](https://make.fun/badge/best-fishing-game-20261213-1200/jayhai/emberlake-fishing-game/reward.svg)

Entry for the make.fun bounty [Make the best fishing game](https://make.fun/bounty/best-fishing-game-20261213-1200).

A complete, original fishing game that plays offline in a desktop browser
from its own static files. Cast into a dusk lake, wait through the nibbles,
hook on the flash, then work the tension minigame — hold to reel, let go
when the fish surges, and never let the line snap.

## How to play

- **Aim** with the mouse or `←` / `→`
- **Hold** `SPACE` (or the mouse) to charge the cast, **release** to throw
- **Tap** `SPACE` / click the instant the red **!** flashes to hook the fish
- **Hold / release** to reel: progress fills while you hold, tension falls
  while you let go. Max the tension and the line snaps!
- `B` opens the tackle shop, `L` the catch log, `M` mutes

Every catch is counted, weighed, logged and sold on the spot. Spend the
coins on a better rod, glowworm bait and moonthread line, and chase the
ten species of Emberlake — from the Pebble Guppy to the legendary
🌈 Aurora Salmon. Your day (coins, log, tackle) is saved in the browser.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Any static file server works too — `game/index.html` is the whole entry
point, with no network requests and no external assets. All art is drawn
in code on a canvas; all sound is synthesized with WebAudio.

## Layout

- `game/index.html` — page, sidebar (catch log + tackle shop) and styles
- `game/src/fish.js` — the ten species and the rarity-weighted bite roll
- `game/src/game.js` — casting, biting, hooking and the tension minigame
- `game/src/render.js` — the dusk lake, dock, fisher, rod, line and fish
- `game/src/ui.js` — stats, catch log, shop and field guide
- `game/src/audio.js` — synthesized sound effects (no audio files)
- `game/src/state.js` — shared state, shop data and the saved day
- `game/src/shots.js` — `?shot=caught|reeling|bite|shop&seed=N` scenes:
  an autopilot plays the real game forward to stage each screenshot
- `main.ts` — hands the entry in: copies `game/` + `screenshots/` to
  `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged
- `screenshots/` — four real renders of the game (see `shots.json`)

Built for the make.fun bounty "Make the best fishing game"
(2026-12-13 → 2026-12-14). MIT licensed — see `LICENSE`.
