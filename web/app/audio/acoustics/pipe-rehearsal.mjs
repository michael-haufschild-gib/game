import assert from "node:assert/strict";
import { enter,freshJourney,Gestures,physicalWalk,fitting,dock as wire } from "../../game/testing/gestures-fixture.mjs";
import { playKey } from "../../arcs/chorus/gesture-fixture.mjs";
import { listeningEar,receivingLip } from "./pipe-space.js";

export async function listeningBench(scene){
  const {play:old}=await enter(scene);
  const arrivals=[];
  const account=event=>{if(event.type==="resonance")arrivals.push(event);};
  const g=new Gestures(await freshJourney(old.save(),account,375),scene);
  return {g,arrivals};
}
function stand(g,x){
  physicalWalk(g.play,g.origin+x);
  g.wait(.10);
  return listeningEar(g.play.snapshot());
}
function leaveCup(g,x){
  g.play.walk(g.origin+x,423);
  const steps=[];
  for(let frame=1;frame<=27;frame++){
    g.play.tick(1/60);
    if(frame%3===0)steps.push({at:frame/60,ear:listeningEar(g.play.snapshot())});
  }
  return steps;
}
export async function hearLift(){
  const {g,arrivals}=await listeningBench(10);
  wire(g,1006,1008);wire(g,1003,1005);
  const near=stand(g,fitting(g,1001).x),save=g.play.save();
  playKey(g,1010);
  const state=g.play.snapshot();
  assert.equal(arrivals.length,2,"The seated elbow and stopped return must give just the two direct arrivals.");
  const notes=arrivals.map(event=>({...event,lip:receivingLip(event,state)}));
  stand(g,fitting(g,1001).x);
  const bell=fitting(g,1002).x,steps=leaveCup(g,bell);
  const far=stand(g,bell);
  const ear=listeningEar(g.play.snapshot());
  g.play.trail.pan(g.origin+765);
  const browsed=g.play.snapshot();
  assert.ok(Math.abs(browsed.cameraX-browsed.actorWorldX)>400);
  assert.deepEqual(listeningEar(browsed),ear);
  return {notes,near,far,steps,save,key:fitting(g,1010),alto:fitting(g,1009)};
}
