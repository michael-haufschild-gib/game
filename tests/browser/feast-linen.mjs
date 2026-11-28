import assert from "node:assert/strict";
import { enter } from "../../web/app/game/testing/gestures-fixture.mjs";
import { gluttonyDistance } from "../../web/app/circles/03-gluttony/apparatus/hit-shapes.js";
import { inkPoint } from "../../web/app/circles/03-gluttony/apparatus/linen-mesh.js";

function record(s){
  const panels=s.feastLinen.map(({points,water})=>({points:Array.from(points),water:Array.from(water)}));
  return {props:s.props.slice(0,4),feastLinen:panels};
}
function pull(g){
  g.grip(0);g.tap(516,256);
  let best=null,largest=0;
  for(let i=0;i<1400&&g.play.input.action;i++){
    g.play.tick(1/60);
    if(!g.play.input.action?.held)continue;
    const s=g.play.snapshot(),p=s.props[0];
    const low=inkPoint(s.feastLinen,1,57,39);
    const late=Math.abs(low[0]-p.x-57);
    if(late>largest){best=record(s);largest=late;}
  }
  assert.ok(best&&largest>2,"Her loaded hand must move the brass before the lower ink follows: "+largest);
  return {best,largest};
}
function picking(s){
  const seam=s.props[0],point=inkPoint(s.feastLinen,1,59,39);
  const ring=inkPoint(s.feastLinen,1,0,8);
  return {on:gluttonyDistance(seam,s.props,...point,s),eye:Math.hypot(ring[0]-seam.x,ring[1]-seam.y)};
}
export async function linenPortrait(page){
  const g=await enter(14);g.wait(7);
  const wet=record(g.play.snapshot()),{best,largest}=pull(g),pick=picking(best);
  assert.ok(pick.on===0&&pick.eye<.01,JSON.stringify(pick));
  const r=await page.evaluate(async takes=>(await import("../tests/browser/feast-linen-probe.mjs")).inspectLinen(takes),{wet,best});
  assert.ok(r.wet.darker>30 && r.wet.left===0 && r.wet.dry===0,JSON.stringify(r));
  assert.ok(r.lag.hem>70 && r.lag.lintel===0,JSON.stringify(r));
  assert.ok(r.clearance>5,JSON.stringify(r));
  console.log("Actual printed feast under the working hand, the wet yarn and the delayed hem", {largest,pick,...r});
}
