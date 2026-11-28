import assert from "node:assert/strict";
import { enter,freshJourney,Gestures,physicalWalk } from "../play/gestures-fixture.mjs";
const width=960,wash=44*width+762;
function fitting(g,kind){
  const found=g.play.snapshot().props.find(p=>p.kind===kind);
  assert.ok(found,"Missing ash-board fitting "+kind);return found.id;
}
function cut(g){
  g.dock(1,5);g.move(2,310,403);g.wait(4);
  assert.equal(g.item(6).interactive,false);
  g.move(0,g.item(3).x+17.4,g.item(0).y);g.wait(5);g.proof(6);
}
function trees(g){
  g.move(1,438,360);g.move(2,401,374);g.dock(0,5);g.wait(2);g.proof(3);
}
export function until(j,condition,why,limit=2800){
  for(let i=0;i<limit&&!condition();i++)j.tick(1/60);
  assert.ok(condition(),why+" "+JSON.stringify(j.snapshot().ashboard));
}
export async function follow(){
  const red=await enter(42);cut(red);
  const j=red.play;
  physicalWalk(j,43*width+250);trees(new Gestures(j,43));
  physicalWalk(j,wash);
  return new Gestures(j,44);
}
export function adjust(g,kind,x){const id=fitting(g,kind);g.move(id,x,g.item(id).y);}
export function sendAsh(g){
  g.move(0,403,403);g.move(1,404,377);
}
export function cleanBearing(g){
  g.move(2,581,352);g.wait(6);g.proof(3);
}
export async function finished(dry,events=[]){
  const first=await follow();
  const j=await freshJourney(first.play.save(),e=>events.push(e)),g=new Gestures(j,44);
  if(dry){
    adjust(g,2600,742);adjust(g,2601,701);
    until(j,()=>j.wasm.ashboard_read(11)===1,"The boy could not offer the clean cuts");
    sendAsh(g);cleanBearing(g);
  }else{
    sendAsh(g);
    until(j,()=>j.wasm.ashboard_read(7)>.35,"The first wash did not take to the timber");
    cleanBearing(g);
    until(j,()=>j.wasm.ashboard_read(11)===2,"The weighted board did not come up on the wheel rope");
  }
  physicalWalk(j,45*width+70);
  until(j,()=>j.wasm.ashboard_read(0)===8,"The boy and the worker did not reach the tread");
  return j;
}
