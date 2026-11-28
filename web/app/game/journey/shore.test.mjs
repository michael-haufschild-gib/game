import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { createJourney } from "./journey.js";
import { Gestures } from "../testing/gestures-fixture.mjs";
import { bodyPose } from "../../cast/company/gait.js";

const binary=WebAssembly.compile(await readFile(new URL("../../../game.wasm",import.meta.url)));
const dt=1/60;
async function run(scene=0) {
  const events=[];
  const {exports:w}=await WebAssembly.instantiate(await binary);
  w.visit(scene);
  const save=scene===0 ? null : {version:1,started:true,scene,actorX:250,
    machine:Array.from({length:w.save_len()},(_,i)=>w.save(i))};
  const j=createJourney(w,save,(e)=>events.push(e));
  if (!j.started) j.start();
  return {j,w,events};
}
function tap(j,x,y){j.down(x,y,8);j.up(x,y);}
function frames(j,n) {for(let i=0;i<n;i++)j.tick(dt);}
function until(j,condition,n=1000) {
  for(let frame=0;frame<n;frame++){j.tick(dt); if(condition())return;}
  assert.fail("Mara did not reach the expected physical state");
}
function water(events,source){return events.filter((e)=>e.type==="water" && e.waterSource===source);}

test("a distant touch makes no wave until Mara kneels at the apron and her near hand reaches the water",async()=>{
  const {j,w,events}=await run();
  const x=521;
  tap(j,x,480);frames(j,22);
  assert.equal(w.surface_height_at(x,3),0);
  assert.equal(water(events,"hand").length,0);
  assert.ok(j.trail.x<x-90);
  let sawReach=false,maxReach=0;
  until(j,()=>{
    const action=j.hands.waterPose();
    if(action?.phase==="reach" || action?.contacted) {
      const state=j.snapshot();
      const shoulder=bodyPose(state,{moving:0,distance:0,sitting:0}).shoulder;
      const dx=(action.handWorldX-state.actorWorldX)*action.facing-shoulder[0]-1;
      const dy=action.handY-state.floorY-shoulder[1]-1;
      maxReach=Math.max(maxReach,Math.hypot(dx,dy));
      if(action.phase==="reach" && action.handY<458)sawReach=true;
    }
    return water(events,"hand").length>0;
  });
  const {action,floorY,actorWorldX}=j.snapshot();
  assert.ok(sawReach && action.contacted && action.overhang>.85);
  assert.ok(Math.abs(action.handWorldX-x)<1 && Math.abs(action.handY-465)<4);
  assert.ok(action.handWorldX-actorWorldX<=30 && action.handY-floorY<45);
  assert.ok(maxReach<38.1,"the painted forearm stretched beyond its shoulder span: "+maxReach);
  assert.ok(Math.abs(w.surface_height_at(x,3))>.01);
  assert.equal(water(events,"hand")[0].worldX,action.handWorldX);
  frames(j,50);
  assert.equal(j.hands.waterPose(),null);
});

test("panning from water, an interrupted approach and a tap beyond the fire door leave the water alone",async()=>{
  const {j,w,events}=await run();
  j.snapshot(500);
  j.down(518,476,8);j.move(430,476);j.up(430,476);
  assert.ok(j.trail.browsing && j.hands.waterPose()===null);
  tap(j,620,478);frames(j,10);j.key("Escape");
  const stopped=j.trail.x;
  frames(j,45);
  assert.equal(j.trail.x,stopped);
  assert.equal(w.surface_height_at(620,4),0);
  tap(j,j.trail.gate+90,480);
  assert.equal(j.hands.waterPose(),null);
  tap(j,783,477);
  assert.equal(j.hands.waterPose(),null,"the raised fly gallery reaches too far above the water");
  assert.deepEqual(water(events,"hand"),[]);
});

test("a held hand draws a short local wake across the surface while a deep pool tap still dives",async()=>{
  const {j,w,events}=await run();
  const control=await run();
  j.down(490,482,8);
  control.j.down(490,482,8);
  until(j,()=>j.hands.waterPose()?.contacted);
  until(control.j,()=>control.j.hands.waterPose()?.contacted);
  const steady=j.hands.waterPose().handWorldX;
  j.move(498,480);
  frames(j,16);frames(control.j,16);
  const moved=j.hands.waterPose();
  const drawn=w.surface_height_at(498,3)-control.w.surface_height_at(498,3);
  assert.ok(moved.handWorldX>steady+6 && Math.abs(drawn)>.025,"dragging the immersed wrist must move additional water");
  assert.equal(j.trail.browsing,false);
  j.cancel();
  assert.equal(j.hands.waterPose()?.phase,"withdraw");
  frames(j,24);
  assert.equal(j.hands.waterPose(),null);
  tap(j,156,476);
  until(j,()=>j.trail.locomotion().mode===7 && j.floorY>466);
  assert.ok(Math.abs(j.trail.x-156)<12);
  assert.equal(water(events,"hand").length,1);
});

test("the water hook wakes the traversable sump only when its carried iron enters the actual pool",async()=>{
  const {j,w,events}=await run(4);
  const origin=4*960;
  const g=new Gestures(j,4);
  const hook=g.item(0);
  g.grip(0);
  assert.equal(water(events,"load").length,0);
  g.tap(211,433);
  until(j,()=>water(events,"load").length>0);
  const impact=water(events,"load")[0];
  assert.ok(impact.worldX>=origin+109 && impact.worldX<=origin+222);
  assert.ok(w.prop(0,2)>hook.y+27);
  assert.ok(Math.abs(w.surface_height_at(impact.worldX,2))>.001);
});

test("the false brass and iron disturb their own vessels and the washhouse drain feeds a separate local wave",async()=>{
  const casting=await run(22);
  const rack=new Gestures(casting.j,22);
  rack.move(0,438,367);
  rack.move(1,575,367);
  rack.wait(1);
  const sounds=water(casting.events,"load").map((e)=>e.worldX-22*960);
  assert.ok(sounds.some((x)=>Math.abs(x-438)<38) && sounds.some((x)=>Math.abs(x-575)<38));
  assert.ok(rack.item(4).y<353 && rack.item(5).y<353);
  assert.equal(casting.w.surface_height_at(22*960+438,4),0);
  const drain=await run(18);
  const wash=new Gestures(drain.j,18);
  wash.move(1,348,256);
  wash.wait(1);
  const x=18*960+634;
  assert.ok(drain.j.snapshot().effluent>0.02);
  assert.ok(water(drain.events,"sluice").some((e)=>Math.abs(e.worldX-(18*960+369))<1));
  let movement=0;
  for(let i=0;i<36;i++) {
    drain.j.tick(dt);
    movement=Math.max(movement,Math.abs(drain.w.surface_height_at(x,4)));
  }
  assert.ok(movement>0.03,"the open drain discharged into a different reach");
});
