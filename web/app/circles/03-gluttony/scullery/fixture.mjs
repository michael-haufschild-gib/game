import assert from "node:assert/strict";
import { enter } from "../../../game/testing/gestures-fixture.mjs";
export async function openCharity(){
  const table=await enter(19);
  table.move(6,500,255);table.move(7,704,354.3);
  for(const [id,x] of [348,495,642].entries())table.move(id,x,321);
  for(const [a,b] of [[3,9],[4,10],[5,11]])table.dock(a,b);
  table.wait(6);table.proof(8);
  assert.ok(table.play.findings.has(19),"the existing charity table opens by serving all three returns");
  return table.play;
}
