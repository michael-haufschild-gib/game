import assert from "node:assert/strict";
import { enter,freshJourney,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";

export const origin=36*960;
function exposure(g){
  const s=g.play.snapshot(),{props,scene,complete,seatShadowX,flow,feederDepth,shadowX,chapelOpening,chapelSpot,terrain}=s;
  assert.ok(s.chapelAir?.field.length===180,"the packaged room must expose its retained concentration field");
  return {scene,origin,props,complete,seatShadowX,flow,feederDepth,shadowX,chapelOpening,chapelSpot,terrain,
    reducedMotion:false,time:0,chapelAir:{field:Array.from(s.chapelAir.field),transmission:Array.from(s.chapelAir.transmission)}};
}
function take(g){return {sample:exposure(g),save:g.play.save()};}
export async function chapelJourney(){
  const g=await enter(36),banked=take(g);
  g.dock(4,6);g.move(3,373,316);g.move(2,687,365);g.move(0,603,217);
  g.move(1,486,372);g.wait(4.5);
  const fed=take(g);
  assert.equal(g.item(5).interactive,false,"the fitted card disappears in heavy feed");
  g.move(1,404,372);g.wait(12);
  const clear=take(g);
  assert.equal(g.item(5).interactive,false,"a banked tongue cannot record a tracer in clean air");
  g.move(1,414,372);g.wait(4);
  assert.ok(g.item(5).interactive,"one could read the actual burnt book under a narrow trace");
  const lit=take(g);
  g.move(3,373,325);g.wait(.4);
  const missed=take(g);
  assert.equal(missed.sample.chapelOpening,0);assert.equal(g.item(5).interactive,false);
  assert.ok(fed.sample.flow>lit.sample.flow && clear.sample.flow<.1);
  return {banked,fed,clear,lit,missed};
}

export async function returnToReader(signed){
  const j=await freshJourney(signed);
  physicalWalk(j,origin-84);assert.equal(j.scene,35);
  physicalWalk(j,origin+770);assert.equal(j.scene,36);
  const back=await freshJourney(j.save());
  assert.ok(back.snapshot().complete);
  assert.equal(back.snapshot().props[4].state,2,"its own locating stud holds the card on the return");
  return back.save();
}
