import assert from "node:assert/strict";
import { enter,freshJourney,physicalWalk } from "../../../game/testing/gestures-fixture.mjs";
import { cue,seated,use } from "../../01-limbo/paperorchestra/fixture.mjs";

export async function justBeforeSigning(instrument){
  const early=await seated();
  use(early,926,405);cue(early);cue(early,instrument);cue(early);
  const keeper=await enter(61);
  keeper.inspect(8);keeper.move(9,743,397);keeper.move(0,589,284);
  keeper.wait(7);keeper.dock(1,4);keeper.wait(2);
  const theta=(Math.atan2(-66,58)+Math.atan2(6,71))/2;
  keeper.move(2,618+35*Math.cos(theta),346+35*Math.sin(theta));keeper.proof(3);
  physicalWalk(keeper.play,keeper.origin+864);
  // Join two earned chapters. The signing and press stay completely unplayed.
  const progress=keeper.play.save();
  progress.drama.scenes.push(early.save().drama.scenes.find(p=>p.scene===6));
  return freshJourney(progress,()=>{},375);
}
export function beginAt(play,x,y){
  const wx=play.scene*960+x;play.down(wx,y,6);play.up(wx,y);
  assert.ok(play.drama.exchange,"the ink, paper edge or boot should take the touch");
}
export function until(play,predicate){
  for(let n=0;n<3000;n++){
    play.tick(1/60);
    if(predicate())return;
  }
  assert.fail("The physical encounter did not reach its expected position: "+play.narrative);
}
export function finish(play){
  until(play,()=>!play.drama.exchange);
}
