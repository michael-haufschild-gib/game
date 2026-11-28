import assert from "node:assert/strict";
import test from "node:test";
import { freshJourney,Gestures } from "../../../game/testing/gestures-fixture.mjs";
import { bodyPose,footFor } from "../gait.js";
import { climbingHand } from "./climbing.js";
import { advanceGait } from "./walking.js";

const dt=1/60;
const motion=()=>({moving:0,distance:0,sitting:0});
async function near(scene,x) {
  const path=await freshJourney();
  path.wasm.visit(scene);
  const machine=Array.from({length:path.wasm.save_len()},(_,i)=>path.wasm.save(i));
  return freshJourney({version:1,started:true,scene,machine,actorX:x});
}
function perform(s,m) {
  s.dt=dt;
  advanceGait(m,s);
  return [footFor(s,m,false),footFor(s,m,true)];
}
function frames(j,n,record){
  for(let i=0;i<n;i++){j.tick(dt);record(j.snapshot());}
}
function measured(foot,s) {
  return {x:s.actorWorldX+s.facing*(foot.x-4.1*Math.sin(foot.pitch)),
    y:s.floorY+foot.y+4.1*Math.cos(foot.pitch),stance:foot.planted};
}
function contacts(s,m) {return perform(s,m).map(foot=>measured(foot,s));}
test("the loaded opening iron moves to the cradle while a backwards planted boot stays on its original board",async()=>{
  const j=await near(0,249),g=new Gestures(j,0),m=motion();
  g.grip(0);g.tap(491,286);
  let last=null,distance=0,steps=0;
  frames(j,600,s=>{
    const feet=contacts(s,m);
    if(last&&s.action?.load>.7&&s.action.contacted&&s.facing<0&&s.actorWorldX>last.x+.2){
      const holds=feet.filter((f,i)=>f.stance&&last.feet[i].stance&&Math.abs(f.x-last.feet[i].x)<.09);
      if(holds.length){distance+=s.actorWorldX-last.x;steps++;}
    }
    last={feet,x:s.actorWorldX};
  });
  assert.ok(j.snapshot().props[0].state===2 || j.wasm.save(0)===1,"Mara must actually hook the weight");
  assert.ok(distance>75&&steps>45,"too little backwards travel had support: "+distance);
});
test("both the ascending and descending shoe match their own stepped ramp height and turn without swapping places",async()=>{
  const j=await near(4,45),w=j.wasm,m=motion(),x=3*960+842;
  w.actor_reset(x,j.trail.gate);
  const s=j.snapshot();s.locomotion=j.trail.locomotion();
  const feet=contacts(s,m);
  assert.ok(Math.abs(feet[0].y-feet[1].y)>19);
  for(const f of feet)assert.ok(Math.abs(f.y-w.sole_height(0,f.x))<.02);
  const reversed=contacts({...s,facing:-s.facing},m);
  for(const [i,f] of reversed.entries()){
    assert.ok(Math.abs(f.x-feet[i].x)<.02&&Math.abs(f.y-feet[i].y)<.02);
  }
});
test("both palms remain within reach as each boot gains the last bank rung and steps over the lip",async()=>{
  const j=await near(0,708),w=j.wasm,m=motion();
  w.actor_go(790,373,0);
  let count=0,nearLip=0,minFoot=100;
  for(let i=0;i<220;i++){
    w.actor_tick(dt);
    const s=j.snapshot();
    if(s.locomotion.mode!==6)continue;
    const feet=perform(s,m),body=bodyPose(s,m);
    count++;
    for(const far of [false,true]){
      const hand=climbingHand(s,body,far);
      const reach=Math.hypot(hand[0]-body.shoulder[0]-(far?-2.5:1),hand[1]-body.shoulder[1]-1);
      assert.ok(reach<39,"painted palm detached from its paper shoulder at "+s.floorY+" by "+reach);
    }
    if(s.floorY-s.locomotion.anchorY<10){
      nearLip++;
      minFoot=Math.min(minFoot,...feet.map(f=>Math.abs(s.floorY+f.y+4-s.locomotion.anchorY)));
    }
  }
  assert.ok(count>27 && nearLip>4 && minFoot<1);
  assert.equal(w.actor_get(1),373);
});

test("a helm pull carries the two planted soles of each passenger with the moving, tilting gunwale",async()=>{
  const j=await freshJourney({version:1,started:true,scene:28,machine:[2,.81,1,1,0,0,1],actorX:705});
  const g=new Gestures(j,28),w=j.wasm,m=[motion(),motion()];
  const hull=g.item(3);
  g.tap(hull.x+19,hull.y-7);g.wait(3.5);
  assert.equal(j.trail.supportScene,28);
  g.move(1,g.item(1).x,g.item(3).y-23);
  let last=null;const carried=[0,0];
  frames(j,110,s=>{
    const d=s.ride,p=s.companion;
    if(!d||!p||p.supportScene!==28||s.locomotion.supportScene!==28)return;
    const guide={...s,actorX:p.x,actorWorldX:p.worldX,floorY:p.feetY,facing:p.facing,locomotion:p,action:null};
    const heels=[contacts(s,m[0]),contacts(guide,m[1])];
    const fraction=heels.map(pair=>pair.map(f=>(f.x-d.left)/(d.right-d.left)));
    if(last) {
      for(const i of [0,1]){
        const fixed=heels[i].some((f,k)=>f.stance&&last.heels[i][k].stance&&Math.abs(fraction[i][k]-last.fraction[i][k])<.002);
        if(fixed)carried[i]+=Math.abs(d.left-last.left);
      }
    }
    last={left:d.left,heels,fraction};
  });
  assert.ok(w.prop(3,1)<605);
  assert.ok(carried.every(distance=>distance>34),"Mara and Silvio must each bear down on the travelling timber "+carried);
});
