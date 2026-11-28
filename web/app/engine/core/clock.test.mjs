import assert from "node:assert/strict";
import { test } from "node:test";
import { stageClock } from "./clock.js";

function run(clock, refreshMs, frames, ready = () => true) {
  const ticks = [];
  let now = 0;
  clock.advance(now, true, () => {});
  for (let i = 0; i < frames; i++) {
    now += refreshMs;
    clock.advance(now, ready(i), (s) => ticks.push(s));
  }
  return ticks;
}

test("a 144 Hz desktop presents every refresh with a 1/144 s step", () => {
  const ticks = run(stageClock(), 1000 / 144, 288);
  // After the first dozen refreshes the clock knows the panel and paints each one.
  assert.ok(ticks.length >= 280, `painted ${ticks.length} of 288 refreshes`);
  for (const s of ticks.slice(-240)) assert.ok(Math.abs(s - 1 / 144) < 1e-6, `step ${s}`);
});

test("a 120 Hz phone presents every second refresh with an even 1/60 s step", () => {
  const ticks = run(stageClock({ ceiling: 90 }), 1000 / 120, 480).slice(30);
  assert.ok(ticks.length > 200);
  for (const s of ticks) assert.ok(Math.abs(s - 1 / 60) < 1e-6, `step ${s}`);
});

test("simulated time follows the wall clock through a busy GPU", () => {
  const busy = (i) => i % 3 !== 0;
  const ticks = run(stageClock(), 1000 / 60, 600, busy);
  const total = ticks.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(total - 10) < 0.06, `simulated ${total}s of 10s`);
});

test("a stall advances the simulation by at most a tenth of a second", () => {
  const clock = stageClock();
  const ticks = [];
  clock.advance(0, true, () => {});
  clock.advance(16.7, true, (s) => ticks.push(s));
  clock.advance(2016.7, true, (s) => ticks.push(s));
  assert.ok(ticks.at(-1) <= 0.1);
});
