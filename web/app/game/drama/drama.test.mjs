import assert from "node:assert/strict";
import test from "node:test";
import { enter, freshJourney, physicalWalk } from "../testing/gestures-fixture.mjs";
import { createJourney } from "../journey/journey.js";

function follow(play, choice = 0) {
  const stage = play.snapshot();
  const m = stage.drama.marks[choice];
  assert.ok(m, "Story action must be physically offered");
  play.down(stage.origin + m.x, m.y, 10);
  play.up(stage.origin + m.x, m.y);
  for (let i = 0; i < 1200 && play.drama.exchange; i++) play.tick(1 / 60);
  assert.equal(play.drama.exchange, null, "The person offering the exchange must be within physical reach");
  return play.snapshot();
}

test("turning the shoe waits for a real hand, preserves a second item on reload, and returning leaves the pair together", async () => {
  const { play } = await enter(0);
  const sill = play.snapshot().drama.marks[0];
  play.down(sill.x, sill.y, 9);
  play.up(sill.x, sill.y);
  assert.deepEqual(play.save().drama.scenes, []);
  for (let i = 0; i < 350 && play.drama.exchange; i++) play.tick(1 / 60);
  assert.match(play.snapshot().narrative, /half a damp kitchen slip/u);
  follow(play);
  const restarted = createJourney(play.wasm, play.save(), () => {});
  assert.match(restarted.snapshot().drama.marks[0].label, /prompter/u);
  follow(restarted);
  follow(restarted);
  assert.match(follow(restarted).narrative, /side by side/u);
});

test("the child can keep a bassoon or give the usher a violin and each lasting handoff survives loading", async () => {
  for (const [choice, recipient, object] of [[0,"child","reed"],[1,"usher","fiddle"]]) {
    const { play } = await enter(2);
    follow(play);
    follow(play);
    const committed = follow(play, choice);
    assert.ok(committed.drama.objects.some((p) => p.owner === recipient && p.kind === object));
    const restored = createJourney(play.wasm, play.save(), () => {});
    assert.ok(restored.snapshot().drama.objects.some((p) => p.owner === recipient && p.kind === object));
    assert.match(follow(restored).narrative, /mark from the moulding/u);
  }
});

test("freeing the press takes Lucia’s light out of the earlier kitchen even before Mara signs the evidence", async () => {
  const keeper = await enter(61);
  keeper.inspect(8);
  keeper.move(9,743,397);
  keeper.move(0,589,284);
  keeper.wait(7);
  keeper.dock(1,4);
  keeper.wait(2);
  assert.equal(keeper.play.solved,false);
  const play = await freshJourney(keeper.play.save());
  physicalWalk(play,58*960+229);
  const stage = play.snapshot();
  assert.ok(stage.kitchenExtinguished);
  assert.ok(stage.drama.players.every((p)=>p.role!=="lucia"));
  assert.deepEqual(stage.drama.marks.map((m)=>m.label),["Lift the spoon from the cold sill"]);
  const seen = follow(play);
  assert.match(seen.narrative,/her own face in the tin/u);
  const returned = await freshJourney(play.save());
  assert.equal(returned.snapshot().narrative,seen.narrative);
  assert.equal(returned.drama.book.has(58),false,"Mara cannot acquire a living exchange on the empty stage.");
});

test("the gallery evidence opens a walk to the orchestra; listening and letting the child keep the folded page opens the next landing", async () => {
  const row = await enter(6);
  row.move(5,363,350);
  row.wait(2);
  row.move(0,440,373);
  row.inspect(1);
  row.dock(4,1);
  row.wait(1);
  row.dock(2,8);
  row.wait(2);
  row.move(0,697,373);
  row.proof(6);
  const { play } = row;
  assert.ok(play.snapshot().gateWorldX < 7*960);
  follow(play);
  follow(play);
  follow(play,1);
  const gate = follow(play);
  assert.ok(gate.gateWorldX > 7*960);
  assert.match(gate.narrative,/fold under|finger across/u);
  const restored = createJourney(play.wasm, play.save(), () => {});
  assert.equal(restored.snapshot().gateWorldX,gate.gateWorldX);
});
