[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/tranquilnaturevista-code/lantern-keepers-twins/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/tranquilnaturevista-code/lantern-keepers-twins/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

# The Lantern Keeper's Twins

Every picture has a twin — and between the two paintings, a few details
quietly drifted. A flag changed colour. A cat slipped away. The moon
filled in while nobody was looking.

**Entry for the [make.fun bounty "Make the best spot the difference game"](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)**
($100, 50 places, closes 2026-12-16 04:00 UTC).

## The three pictures

1. **Harbour at Dusk** — Maren lights the lighthouse; eight details
   drifted between the original and its twin.
2. **Market Lane** — morning stalls and bunting; the stallholders swear
   nine things were different yesterday.
3. **The Clocktower Garden** — night, fireflies, and an owl who may or
   may not be watching. Ten differences hide among the hedges.

Every scene is painted procedurally on canvas in code — gradient skies,
lit windows, glittering water, cobbles, hedges — with no image files at
all. The same paint function renders both panels; a flag flips only the
deliberate differences, so the pair is identical everywhere else.

## How to play

Open `game/index.html` in desktop Chrome (or run `node serve.ts` and open
http://127.0.0.1:8125/). It plays fully offline from its own files.

- **Click either picture** where they differ. A golden ring marks the
  find on both panels at once, the counter of what's still hiding drops,
  and a music-box chime climbs the pentatonic ladder.
- **Wrong clicks** cost score and add five seconds to the clock.
- **Hints** (3 per picture, 20-second cooldown): the keeper's lantern
  glows near one of the remaining differences — near, never exactly on.
- Finish a picture to earn **one to three stars** (time, mistakes and
  hints all count) and unlock the next. Progress is saved locally.
- **Keyboard**: arrow keys (or WASD) aim the crosshair, `Tab` switches
  picture, `Enter` marks, `H` hints, `R` restarts, `M` mutes, `1`–`3`
  jump between unlocked pictures.
- All sound is synthesized with WebAudio — plucked chimes, a wooden
  knock for a miss, a quiet music-box waltz underneath. No audio files.

## Repository layout

- `game/` — the playable game: `index.html` plus plain ES modules in
  `game/src/` (`scenes.js` paints the pictures, `art.js` holds the
  shared brushes, `main.js` the rules, `audio.js` the music box).
- `screenshots/` — real renders of the game's `?shot=` scenes; the first
  by name is the cover.
- `main.ts` — the hand-in program (Node 22): copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json` with
  `buildDossier` from `vendor/makefun-game.ts`, copied unchanged from
  the competition kit.
- `serve.ts` — a tiny static server for local play and screenshots.
- `shots.json` — which `?shot=` scene each screenshot renders.

## License

MIT — see `LICENSE`.
