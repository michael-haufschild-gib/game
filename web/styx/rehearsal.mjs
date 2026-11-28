import assert from "node:assert/strict";
import { enter,Gestures,physicalWalk } from "../play/gestures-fixture.mjs";
import { releasePetitioners,workHearing } from "../hearing/rehearsal.mjs";
import { styxWitness } from "./witness.js";

function mark(j,index){
  const s=j.snapshot(),m=s.drama.marks[index];
  assert.ok(m,"The street number and torn sleeve must both be genuine available human cues");
  j.down(s.origin+m.x,m.y,7);j.up(s.origin+m.x,m.y);
  for(let i=0;i<1600&&j.drama.exchange;i++)j.tick(1/60);
  assert.equal(j.drama.exchange,null);
}
function local(j,scene){
  physicalWalk(j,scene*960+250);return new Gestures(j,scene);
}
export async function walkToArch(choice){
  const faces=await enter(30),j=faces.play;
  mark(j,0);mark(j,0);mark(j,choice);
  releasePetitioners(faces);workHearing(j,30);
  const jetty=local(j,31);
  jetty.move(0,340,402);jetty.dock(1,6);jetty.dock(2,7);jetty.proof(3);
  const lock=local(j,32);
  lock.move(0,367.5,371);lock.move(1,491,350);lock.wait(5);lock.dock(7,3);
  lock.move(2,582,349);lock.move(0,415,371);lock.wait(4);lock.proof(6);
  const cord=local(j,33);
  cord.dock(0,5);cord.dock(1,3);cord.move(2,707,380);cord.wait(4);cord.dock(8,9);cord.proof(6);
  local(j,34);physicalWalk(j,34*960+617);
  return j;
}
function blade(w,at){
  w.grab(1);w.drag_to(w.prop(1,1),w.prop(3,2)-25+24*at);w.release();
}
function untilKeel(w,x){
  for(let i=0;i<900&&w.prop(3,1)<x;i++)w.step(1/240);
  assert.ok(w.prop(3,1)>=x,"The real hull should pass the observation mask");
}
export async function atMooring(){
  const g=await enter(28),j=g.play,w=j.wasm;
  g.dock(0,5);g.move(1,g.item(1).x,g.item(3).y-3);
  assert.equal(w.meter(8),0);
  return g;
}
export async function throughHood(loseHelm=false){
  const g=await atMooring(),j=g.play,w=j.wasm;
  w.inspect(2);
  untilKeel(w,436);
  if(loseHelm)blade(w,.5);
  untilKeel(w,476);
  const room=j.snapshot();
  return {j,room,hood:styxWitness(j,room)};
}
