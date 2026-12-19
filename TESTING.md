# Testing — Skybound Courier

## Logic tests

```
node logic-test.mjs
```

Extracts the pure flight logic from `game/index.html` and checks: level table,
deterministic seeding, steering/bank/heading/altitude, boost vs brake speed and
fuel burn, perfect (+300) / edge (+150) / missed ring scoring, rock and goose
collisions with invulnerability, out-of-fuel and crash endings, crosswind drift,
an autopilot that flies all three routes ring-to-ring to completion, and that
the game file contains no network references.

## Entry program

```
node main.ts
```

Copies `game/` and `screenshots/` to `out/` (or `$MAKEFUN_OUTPUT_DIR`) and
writes `dossier.json` via the official kit's `buildDossier`. Must exit 0.

Latest run: 20/20 checks passed; autopilot completed all three routes
(6/6, 8/8 and 10/10 rings).

## Screenshots

Rendered with headless Chrome at 1280×720 from the game's own demo states
(`game/index.html?screen=title|flight|victory|defeat`), each ≤ 256 KiB:
title cover, in-flight HUD (altitude/speed/heading/fuel, next ring, rock and
goose), victory and defeat panels over the sunset route.
