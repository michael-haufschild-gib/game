import assert from "node:assert/strict";
export function exposeBothBoards(bound) {
  bound.dock(0,9);
  bound.dock(1,9);
  bound.dock(2,9);
  bound.move(3,341,406);
  bound.move(5,560,362);
  bound.move(5,429,362);
  assert.equal(bound.play.snapshot().progress,.5);
  bound.move(4,554,374);
  bound.move(5,560,362);
  bound.dock(6,10);
  bound.dock(7,11);
  assert.equal(bound.item(8).interactive,false);
  bound.move(3,599,406);
  bound.proof(8);
}
