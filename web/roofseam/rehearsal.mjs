import assert from "node:assert/strict";
import { enter,Gestures,physicalWalk } from "../play/gestures-fixture.mjs";
export const wing=14*960;
export async function atShoulder(){
  const arriving=await enter(14),j=arriving.play;
  physicalWalk(j,wing-81);
  const g=new Gestures(j,13);g.wait(.4);
  assert.ok(j.snapshot().roofseam?.load>.93);
  return g;
}
export function fitting(g,k){return g.play.snapshot().props.find(p=>p.kind===k&&p.visible);}
export function haul(g,good){
  const k=g.scene===13?3600:3601,p=fitting(g,k);
  const y=k===3600?331+36*(good?1:-1):376-31*(good?1:-1);
  g.move(p.id,p.x,y);
}
export function wait(g,until,why){
  for(let i=0;i<1500;i++){
    if(until(g.play.roofseam.snapshot(g.scene)))return;
    g.play.tick(1/60);
  }
  assert.fail(why+" "+JSON.stringify(g.play.roofseam.save()));
}
export function lend(g){
  const a=fitting(g,3602),b=fitting(g,3603);
  g.move(a.id,b.x,b.y);
}
