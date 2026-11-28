import assert from "node:assert/strict";
import { by as atPantry,dock as seat,move as slide,take as touch } from "../../../game/testing/gestures-fixture.mjs";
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
