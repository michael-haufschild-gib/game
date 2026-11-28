import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { createJourney } from "./journey.js";

const compiled = WebAssembly.compile(await readFile(new URL("../../../game.wasm", import.meta.url)));
async function theatre(save) {
  const instance = await WebAssembly.instantiate(await compiled);
  const events = [];
  const play = createJourney(instance.exports, save, (e) => events.push(e));
  return { play, events };
}
function tap(play, item) {
  play.down(item.x, item.y, 22);
  play.up(item.x, item.y);
}
function advance(play, seconds) {
  for (let i = 0; i < Math.ceil(seconds * 60); i++) play.tick(1 / 60);
}
function until(play, done, seconds = 18) {
  for (let i = 0; i < seconds * 60; i++) {
    const state = play.snapshot(550);
    if (done(state)) return state;
    play.tick(1 / 60);
  }
  assert.fail("Actor did not reach the requested physical state");
}
function loadCradle(play) {
  const [lead, cradle] = play.snapshot().props;
  tap(play, lead);
  tap(play, cradle);
  return until(play, (s) => s.props[3].interactive && !s.action);
}
function readBook(play) {
  tap(play, play.snapshot().props[3]);
  return until(play, (s) => s.complete && !s.action);
}

test("quick touch commands wait for a reachable grip and a visible continuous lift before water flows", async () => {
  const { play, events } = await theatre();
  play.start();
  const [lead, cradle] = play.snapshot().props;
  tap(play, lead);
  tap(play, cradle);
  advance(play, 0.25);
  assert.equal(play.snapshot().heldId, -1);
  assert.equal(play.snapshot().props[0].x, lead.x);
  const phases = new Set();
  let position = lead;
  until(play, (s) => {
    if (s.action) phases.add(s.action.phase + "/" + s.action.tool);
    const ballast = s.props[0];
    assert.ok(
      Math.hypot(ballast.x - position.x, ballast.y - position.y) < 4,
      "weight crossed space between frames",
    );
    if (s.held) assert.ok(Math.abs(s.actorWorldX - ballast.x) < 38, "gripped beyond the reach of the actor");
    position = ballast;
    return s.props[3].interactive && !s.action;
  });
  assert.ok(phases.has("reach/hand"));
  assert.ok(phases.has("operate/tackle"));
  assert.ok(phases.has("set-down/tackle"));
  assert.equal(events.filter((e) => e.type === "water").length, 1);
  tap(play, play.snapshot().props[3]);
  assert.equal(play.snapshot().complete, false);
  assert.match(until(play, (s) => s.complete).narrative, /numbering skips/u);
});

test("a cancellation returns the committed load to the cradle and reload never saves an unplaced command", async () => {
  const { play } = await theatre();
  play.start();
  loadCradle(play);
  const [ballast] = play.snapshot().props;
  play.down(ballast.x, ballast.y, 20);
  play.move(625, 300);
  until(play, (s) => s.held && s.props[0].x > 543);
  const moving = play.snapshot().props[0].x;
  play.cancel();
  assert.equal(play.snapshot().props[0].x, moving);
  const { play: restored } = await theatre(play.save());
  const original = until(play, (s) => !s.action);
  for (const snapshot of [original, restored.snapshot()]) {
    const [weight, basket] = snapshot.props;
    assert.equal(snapshot.heldId, -1);
    assert.equal(weight.state, 2);
    assert.equal(weight.x, basket.x);
    assert.equal(weight.y, basket.y);
  }
});

test("keyboard intent moves the real rail lamp under Mara’s hands before she can unfold the seat", async () => {
  const { play } = await theatre({ version: 1, started: true, scene: 1, machine: [0, 0, 0, 0], actorX: 190 });
  play.key("Tab");
  play.key("Enter");
  for (let n = 0; n < 13; n++) play.key("ArrowRight");
  play.key("Enter");
  assert.equal(play.snapshot().props[0].x, 290);
  until(play, (s) => !s.action && s.props[1].interactive);
  play.key("Tab");
  play.key("Enter");
  assert.equal(play.snapshot().complete, false);
  const placed = until(play, (s) => s.complete);
  assert.ok(Math.abs(placed.actorWorldX - (960 + 588)) < 31);
  const { play: resumed } = await theatre(play.save());
  assert.match(resumed.snapshot().narrative, /tread comes down/u);
  assert.ok(resumed.snapshot().props[1].angle < -1.5);
});

test("the camera can look through a locked crossing while Mara stays behind it", async () => {
  const { play } = await theatre();
  play.start();
  const first = play.snapshot(550);
  tap(play, { x: 895, y: 421 });
  const blocked = until(play, (s) => s.action?.mode==="inspect" && s.action.contacted);
  assert.ok(Math.abs(blocked.actorWorldX-blocked.gateWorldX+13)<3);
  assert.ok(Math.abs(blocked.action.handWorldX-blocked.gateWorldX-7)<1);
  assert.ok(blocked.cameraX > first.cameraX + 100);
  assert.deepEqual(blocked.locations.map((r) => r.scene), [0, 1]);
  assert.equal(blocked.locations.filter((r) => r.showMara).length, 1);
  play.down(blocked.cameraX, 235, 20);
  play.move(blocked.cameraX - 150, 235);
  const viewed = play.snapshot(550);
  play.up(viewed.cameraX - 150, 235);
  assert.ok(viewed.cameraX >= blocked.cameraX + 145);
  assert.equal(viewed.actorWorldX, blocked.actorWorldX);
  const next = viewed.locations.find((r) => r.scene === 1);
  tap(play, { x: next.origin + next.props[0].x, y: next.props[0].y });
  assert.equal(play.snapshot().action, null);
});

test("both apparatuses and the open route survive a walk back and a fresh page load", async () => {
  const { play } = await theatre();
  play.start();
  loadCradle(play);
  readBook(play);
  for (let i = 0; i < 4; i++) {
    tap(play, play.snapshot().drama.marks[0]);
    until(play, (s) => !s.action);
  }
  tap(play, { x: 1170, y: 421 });
  until(play, (s) => s.scene === 1 && s.actorWorldX > 1168);
  const lamp = play.snapshot().props[0];
  play.down(960 + lamp.x, lamp.y, 20);
  play.move(960 + 409, lamp.y);
  play.up(960 + 409, lamp.y);
  until(play, (s) => !s.action && s.props[0].x > 408);
  const { play: again } = await theatre(play.save());
  assert.equal(again.snapshot().actorWorldX, play.snapshot().actorWorldX);
  tap(again, { x: 620, y: 420 });
  const old = until(again, (s) => s.scene === 0 && s.actorWorldX < 625);
  assert.equal(old.facing, -1);
  assert.equal(old.complete, true);
  assert.equal(old.props[0].state, 2);
  tap(again, { x: 1150, y: 420 });
  const back = until(again, (s) => s.scene === 1);
  assert.ok(Math.abs(back.props[0].x - 409) < 1.1);
});
