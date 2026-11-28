import assert from "node:assert/strict";
import test from "node:test";
import { headMount } from "../breath/face.js";
import { actorPose } from "../company/actor-pose.js";
import { armPins } from "../company/arms.js";
import { enter } from "./gestures-fixture.mjs";

const origin=29*960,dt=1/60;
const motion={distance:0,moving:0,sitting:0};
const roles=["mara","silvio"];

function costume(j,guide) {
  const get=guide?j.wasm.guide_get:j.wasm.actor_get;
  const locomotion=guide?j.guide.locomotion():j.trail.locomotion();
  const state={scene:29,actorWorldX:get(0),floorY:get(1),facing:get(5),locomotion};
  return {state,body:actorPose(state,motion)};
}

function watchWrist(j,source,muted){
  const swimmer=j.wet.swimmers,wake=swimmer.wake.bind(swimmer),wrists=new Set();
  const view={heightAt:j.wet.heightAt.bind(j.wet),touch(x,y,p,level){
    const {state,body}=costume(j,source);
    const ends=[false,true].map(far=>armPins(state,body,motion,far,roles[Number(source)]).wrist);
    const matches=ends.findIndex(([dx,dy])=>Math.hypot(state.actorWorldX+dx*state.facing-x,state.floorY+dy+3-y)<.015);
    assert.ok(matches>=0,"the water impulse missed the moving painted palm");
    assert.ok(x>=origin+98 && x<origin+218,"the hand pressed through the bank");
    if(muted)return false;
    const wet=j.wet.touch(x,y,p,level);
    if(wet)wrists.add(matches);
    return wet;
  }};
  swimmer.wake=(world,water,guide)=>wake(world,guide===source?view:water,guide);
  return wrists;
}

async function launch(source,muted){
  const {play:j}=await enter(29),w=j.wasm;
  w.actor_reset(origin+(source?204:148),j.trail.gate);
  w.guide_reset(origin+(source?172:132),j.trail.gate);
  if(!source)j.walk(origin+199,450);
  return {j,wrists:watchWrist(j,source,muted)};
}

function measure(j,guide){
  const {state,body}=costume(j,guide);
  const {neck}=headMount(state,body);
  return {mode:body.mode,feet:state.floorY,head:state.floorY+neck[1]};
}

function watchPair(live,quiet){
  const peak=roles.map(()=>({feet:0,head:0}));
  for(let i=0;i<140;i++){
    live.tick(dt);quiet.tick(dt);
    for(const [person,m] of peak.entries()){
      const a=measure(live,Boolean(person)),b=measure(quiet,Boolean(person));
      if(a.mode!==7 || b.mode!==7)continue;
      m.feet=Math.max(m.feet,Math.abs(a.feet-b.feet));
      m.head=Math.max(m.head,Math.abs(a.head-b.head));
    }
  }
  return peak;
}

for(const source of [false,true]){
  test(roles[Number(source)]+" strokes move both occupants of the mill inlet through the journey driver",async t=>{
    const live=await launch(source,false),quiet=await launch(source,true);
    const peak=watchPair(live.j,quiet.j);
    t.diagnostic(JSON.stringify({wrists:[...live.wrists],peak}));
    assert.equal(live.wrists.size,2,"each painted palm must reach the live water");
    for(const [i,m] of peak.entries()){
      assert.ok(m.feet>.02 && m.head>.02,roles[i]+" did not rise or fall with the wrist-made wave");
    }
  });
}

test("Mara can enter the working inlet from either bank, recover her feet and stand clear of the ripples",async()=>{
  const {play:j}=await enter(29);
  for(const [bank,destination] of [[74,244],[244,74]]){
    j.wasm.actor_reset(origin+bank,j.trail.gate);
    j.walk(origin+158,450);
    for(let i=0;i<160;i++)j.tick(dt);
    assert.equal(j.wasm.actor_get(4),7);
    assert.ok(Math.abs(j.floorY-450)<4);
    j.walk(origin+destination,423);
    for(let i=0;i<240;i++)j.tick(dt);
    assert.equal(j.wasm.actor_get(4),0);
    assert.ok(Math.abs(j.trail.x-origin-destination)<.2);
    assert.equal(j.floorY,423,"remaining waves lifted a boot off the stone bank");
  }
});
