import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney } from "../play/gestures-fixture.mjs";
import { by,id } from "../paytube/rehearsal.mjs";
import { atShelter,drawLine,keepWatch,reachHatch,settleBed,stopPost } from "./rehearsal.mjs";
test("one supported step allows either resting place, and either punt still reaches the Fraud window",async()=>{
  const p=await atShelter();
  stopPost(p,934);
  assert.ok(p.wasm.truckle_read(5)<.70,"A paid-out line hits the end and spills actual tea");
  assert.equal(p.wasm.truckle_read(4),0,"Rocco took back the sound foot");
  reachHatch(p);
  const atHatch=p.save();
  for(const route of [1,2]){
    const routePlay=await freshJourney(atHatch);
    drawLine(routePlay,true);if(route===1)drawLine(routePlay,false);
    settleBed(routePlay,route);
    const branch=routePlay.save();
    for(const passenger of [1,2])await keepWatch(await freshJourney(branch),route,passenger);
  }
});
test("reopening a bedpost in hand returns its weight to the line; later historical passage cannot place Agnese",async()=>{
  const later=await enter(49),record=later.play.save();
  assert.equal(record.truckle,undefined);
  const legacy=await freshJourney(record);
  assert.equal(legacy.truckle.snapshot(49).invited,0);
  const p=await atShelter(),west=by(p,45,875);west.grip(id(west,4001));
  for(let n=0;n<370&&!p.input.action?.held;n++)p.tick(1/60);
  assert.ok(p.input.action?.held);
  const save=p.save(),resumed=await freshJourney(save);
  assert.equal(resumed.input.action,null);
  assert.equal(resumed.wasm.truckle_read(19),0);
  assert.equal(resumed.wasm.truckle_read(1),save.truckle.fields[1]);
  const broken=structuredClone(save);
  broken.truckle.fields[8]=2;broken.truckle.fields[9]=1;
  const reopened=await freshJourney(broken);
  assert.equal(reopened.wasm.truckle_read(8),0);
  assert.equal(reopened.wasm.truckle_read(0),0);
  reachHatch(resumed);settleBed(resumed,1);
});

test("Mara reaches back across the join from one supported body, then looks at the two workers",async()=>{
  const play=await atShelter();
  reachHatch(play);settleBed(play,1);
  const g=by(play,45,941);
  g.grip(id(g,4007));
  let reach;
  for(let n=0;n<380&&play.input.action;n++){
    play.tick(1/60);
    if(play.scene===46&&play.input.action?.phase==="reach")reach=play.snapshot(375);
  }
  assert.ok(reach,"her supported stance must put her feet beyond the shelf's room");
  const west=reach.locations.find(r=>r.scene===45),east=reach.locations.find(r=>r.scene===46);
  assert.equal(west.props[west.action.propId].kind,4007);
  assert.equal(west.showMara,false);
  assert.equal(east.action,null,"the lock fittings must never receive the shelter's prop ID");
  assert.equal(east.actorAction.room,45);
  assert.equal(east.facing,-1);
  assert.ok(east.actorAction.handWorldX<reach.actorWorldX);
  assert.equal(play.wasm.truckle_read(11),1,"the shelf responded exactly once");
  assert.equal(play.input.room,46);
  assert.equal(play.trail.facing,-1,"she watches the cup once she releases the handle");
  play.walk(46*960+63);g.wait(.3);
  assert.equal(play.trail.facing,1,"turning to the workers must never trap ordinary walking");
});
