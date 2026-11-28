import assert from "node:assert/strict";
import { enter,physicalWalk } from "../../../game/testing/gestures-fixture.mjs";
export const origin=6*960;
export async function seated(){
  const row=await enter(6);
  row.move(5,363,350);row.wait(2);row.move(0,440,373);row.inspect(1);
  row.dock(4,1);row.wait(1);row.dock(2,8);row.wait(2);
  row.move(0,697,373);row.proof(6);
  return row.play;
}
export function at(play,local){
  physicalWalk(play,origin+local);
}
export function settle(play){
  for(let i=0;i<1800&&play.drama.exchange;i++)play.tick(1/60);
  assert.equal(play.drama.exchange,null,"Mara must be able to reach the requested fitting from the painted floor");
}
export function use(play,x,y){
  const wx=play.scene*960+x;
  play.down(wx,y,9);play.up(wx,y);settle(play);
}
export function cue(play,option=0){
  const mark=play.snapshot().drama.marks[option];
  assert.ok(mark);
  use(play,mark.x,mark.y);
}
