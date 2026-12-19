// Headless tests for Skybound Courier's pure flight logic.
// Extracts the LOGIC section from game/index.html and exercises it directly,
// plus an autopilot that flies all three routes ring to ring.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(root, "game/index.html"), "utf8");
const logicSrc = html
  .split("/* ================= LOGIC START (pure, testable) ================= */")[1]
  .split("/* ================= LOGIC END ================= */")[0];
const { LEVELS, createState, step, altitudeOf } =
  new Function(logicSrc + "\nreturn { LEVELS, createState, step, altitudeOf };")();

let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log("PASS", name); }
  else { fail++; console.log("FAIL", name); }
}
const idle = { left:0, right:0, up:0, down:0, boost:0, brake:0, mouseX:0, mouseY:0 };

// Level table sanity
check("three levels, rings rise", LEVELS.length === 3 &&
  LEVELS[0].rings < LEVELS[1].rings && LEVELS[1].rings < LEVELS[2].rings);

// Deterministic seeding
const a = createState(1, 777), b = createState(1, 777);
check("same seed, same rings", JSON.stringify(a.rings) === JSON.stringify(b.rings));

// Steering moves and banks the plane
let s = createState(0);
for (let i = 0; i < 60; i++) step(s, { ...idle, right: 1, up: 1 }, 1 / 60);
check("steer right+up moves plane", s.px > 0.15 && s.py > 0.6);
check("bank follows turn", s.bank < -0.05);
check("heading turns east of 090", s.heading > 90 && s.heading < 180);
check("altitude rises with climb", altitudeOf(s) > 400 + 0.52 * 2600);

// Boost burns more fuel and goes faster; brake slows
let fast = createState(0), slow = createState(0);
for (let i = 0; i < 240; i++) { step(fast, { ...idle, boost: 1 }, 1 / 60); step(slow, { ...idle, brake: 1 }, 1 / 60); }
check("boost faster than brake", fast.speed > 200 && slow.speed < 110);
check("boost burns more fuel", fast.fuel < slow.fuel - 2);

// Ring threading: perfect center hit scores 300 and refuels
s = createState(0);
const r0 = s.rings[0];
s.px = r0.x; s.py = r0.y; s.dist = r0.z - 5; s.fuel = 50;
step(s, idle, 0.1);
check("perfect ring +300", s.ringsHit === 1 && s.score === 300 && s.fuel > 50);

// Off-center ring still counts, far ring misses
s = createState(0);
s.px = s.rings[0].x + 0.2; s.py = s.rings[0].y; s.dist = s.rings[0].z - 5;
step(s, idle, 0.1);
check("edge ring +150", s.ringsHit === 1 && s.score === 150);
s = createState(0);
s.px = s.rings[0].x > 0 ? -0.9 : 0.9; s.py = 0.12; s.dist = s.rings[0].z - 5;
step(s, idle, 0.1);
check("far ring missed, no score", s.ringsHit === 0 && s.rings[0].missed && s.score === 0);

// Rock collision costs hull and grants invulnerability
s = createState(0);
const rock = s.rocks[0];
s.px = rock.x; s.py = rock.y; s.dist = rock.z - 5;
step(s, idle, 0.1);
check("rock strike costs hull", s.hull === 2 && s.invuln > 0 && s.shake > 0);

// Goose collision also costs hull
s = createState(0);
const goose = s.geese[0];
s.px = goose.x; s.py = goose.y; s.dist = goose.z - 5;
step(s, idle, 0.05);
check("goose strike costs hull", s.hull === 2);

// Fuel exhaustion ends the flight
s = createState(0); s.fuel = 0.05;
step(s, idle, 0.2);
check("out of fuel phase", s.phase === "outoffuel" && s.fuel === 0);

// Hull exhaustion crashes
s = createState(0); s.hull = 1;
s.px = s.rocks[0].x; s.py = s.rocks[0].y; s.dist = s.rocks[0].z - 5;
step(s, idle, 0.1);
check("hull zero crashes", s.phase === "crashed");

// Crosswind pushes the plane on later levels
s = createState(2);
const px0 = s.px;
for (let i = 0; i < 300; i++) step(s, idle, 1 / 60);
check("crosswind drifts plane", Math.abs(s.px - px0) > 0.02);

// Autopilot: steer toward the next ring, dodge nothing, fly all routes
function autopilot(level) {
  const st = createState(level);
  let guard = 0;
  while (st.phase === "fly" && guard++ < 60 * 240) {
    const next = st.rings.find(r => !r.done && !r.missed);
    const tx = next ? next.x : 0, ty = next ? next.y : 0.52;
    step(st, { ...idle,
      mouseX: Math.max(-1, Math.min(1, (tx - st.px) * 3.2 - st.vx * 0.7)),
      mouseY: Math.max(-1, Math.min(1, (ty - st.py) * 3.2 - st.vy * 0.7)),
    }, 1 / 60);
  }
  return st;
}
for (let lv = 0; lv < 3; lv++) {
  const end = autopilot(lv);
  console.log("  autopilot L" + (lv + 1) + ":", end.phase,
    "rings", end.ringsHit + "/" + end.ringsTotal,
    "hull", end.hull, "fuel", Math.round(end.fuel), "score", end.score);
  check("autopilot completes level " + (lv + 1),
    end.phase === "complete" && end.ringsHit >= end.ringsTotal - 1);
}

// Offline guarantee: no network references in the game file
check("no network refs", !/https?:\/\/|fetch\(|XMLHttpRequest|WebSocket/.test(
  html.replace(/<!--[\s\S]*?-->/g, "")));

console.log("\n" + pass + "/" + (pass + fail) + " checks passed");
process.exit(fail ? 1 : 0);
