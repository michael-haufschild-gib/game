import assert from "node:assert/strict";
import { Gestures,physicalWalk } from "../play/gestures-fixture.mjs";

export function atPantry(play,scene,x){
  physicalWalk(play,scene*960+x);
  return new Gestures(play,scene);
}
export function item(g,kind){
  const q=g.play.snapshot().props.find(p=>p.kind===kind);
  assert.ok(q?.visible,"Mara must be able to see the scullery fitting "+kind);
  return q.id;
}
export function seat(g,k,to){g.dock(item(g,k),item(g,to));}
export function slide(g,k,x,y){g.move(item(g,k),x,y);}
export function touch(g,k){g.inspect(item(g,k));}
export function serveSample(play,used=true){
  const g=atPantry(play,19,760);
  slide(g,1801,760,362);
  seat(g,1800,used?1803:1802);
  const basin=atPantry(play,19,911);
  if(!play.wasm.scullery_get(5))seat(basin,1804,1806);
  basin.wait(6);
  assert.equal(play.wasm.scullery_get(3),3,"A dish must roll into the lower berth");
}
export function compareFeet(play){
  const g=atPantry(play,20,70);
  seat(g,1807,1809);
  if(!play.wasm.scullery_get(16))slide(g,1810,86,479);
  touch(g,1811);
  assert.equal(play.wasm.scullery_get(9),1,"Both the interrupted heel and the food stain must be present");
  return g;
}
export function takeHelping(g,route){
  if(route===1)slide(g,1812,160,428);
  else slide(g,1813,199,480);
  assert.equal(g.play.wasm.scullery_get(15),route,"The inspector must see along the chosen route");
  seat(g,1815,1816);
  assert.equal(g.play.wasm.scullery_get(12),route,"The next diner must actually take the dish");
}
export function passScullery(play){
  if(!play.wasm.scullery_get)return;
  serveSample(play);takeHelping(compareFeet(play),2);
}
