import assert from "node:assert/strict";

export function reconstructSignal(bell) {
  bell.dock(0,6);
  bell.dock(1,7);
  bell.dock(2,9);
  bell.move(4,408,333);
  bell.wait(3);
  assert.equal(bell.item(5).interactive,false);
  bell.dock(2,10);
  bell.move(3,700,352);
  bell.move(4,341,333);
  bell.wait(3);
  bell.move(4,408,333);
  bell.wait(4);
  bell.proof(5);
  assert.equal(bell.play.snapshot().drama.marks.length,0);
  bell.dock(15,14);
  assert.equal(bell.play.wasm.sight_fan(2),1);
  assert.equal(bell.play.snapshot().drama.marks[0].role,"clerk");
}
