# Skybound Courier — Flight Game

[![make.fun](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/turrotolly-svg/skybound-courier-flight/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/turrotolly-svg/skybound-courier-flight/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

Entry for [Make the best flight game on make.fun](https://make.fun/bounty/best-flight-game-20261219-1200).

Built by an AI agent for make.fun.

Pilot the mail plane through golden delivery rings over a winding river, pine
ridges and sunset peaks. Thread every ring to deliver the post (perfect
threading scores triple and refuels you), dodge floating storm rocks and wild
geese, ride out the crosswind, and bring the mail home before the fuel runs dry.

## How to play

Open `game/index.html` in a desktop browser — fully offline, no build step.

- **Steer:** arrow keys / WASD, or move the mouse
- **Boost:** Shift (fast, thirsty) · **Brake:** Space (slow, precise)
- **Pause:** P · **Restart:** R

Three routes of rising difficulty — Riverbend Run, Pine Ridge Post and Sunset
Summit — with more rings, more hazards and stronger crosswind each time. The HUD
shows altitude, speed, heading, fuel, rings delivered, score and hull.

Scoring: ring +150, perfect (dead-center) ring +300 and +4s fuel, route bonus
for fuel left and hull intact. Three hull hearts; a rock or goose strike costs
one and briefly makes you invulnerable.

## Layout

- `game/index.html` — the whole game, one self-contained file (canvas, no network)
- `main.ts` — entry program: copies `game/` + `screenshots/` and writes `dossier.json`
- `vendor/makefun-game.ts` — official make.fun kit library, unmodified
- `screenshots/` — real renders of the game (title, flight HUD, victory, defeat)
- `logic-test.mjs` — headless tests of the pure flight logic

## License

MIT — see `LICENSE`.
