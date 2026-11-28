import { enter,Gestures,by as rig,move as slide } from "../../../game/testing/gestures-fixture.mjs";
import { Campaign } from "../../../game/testing/campaign-fixture.mjs";
import { clearElbow,raiseSail } from "./rehearsal.mjs";

function settleSheets(g){
  g.move(2,568,308);g.move(3,391,382);g.dock(0,5);g.dock(1,6);g.wait(2);g.proof(4);
}
function raiseChest(g){
  g.move(0,373,335);g.wait(3);g.inspect(1);g.dock(2,5);
  g.inspect(1);g.move(0,373,298);g.wait(3);g.proof(3);
}
function breathe(g){
  g.dock(0,4);g.move(1,438,377);g.move(2,573,388);g.wait(4);g.proof(3);
}
export function threadDrum(play){
  const g=new Gestures(play,13);
  g.move(1,552,306);g.move(2,656,348);g.dock(3,9);g.dock(0,6);
  return g;
}
export async function firstScore(bridge=855){
  const play=await raiseSail(await enter(8)), route=new Campaign(play);
  route.previous=8;
  await route.pass(8);
  clearElbow(play);
  const desk=rig(play,9,853);
  slide(desk,1905,bridge,443);slide(desk,1906,922,405);
  route.previous=9;
  settleSheets(await route.enter(10));
  raiseChest(await route.enter(11));
  breathe(await route.enter(12));
  await route.enter(13);
  return threadDrum(play);
}
