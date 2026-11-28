import assert from "node:assert/strict";
import test from "node:test";
import { enter, freshJourney } from "../../../game/testing/gestures-fixture.mjs";
import { bodyPose,footFor } from "../gait.js";
import { advanceGait } from "./walking.js";
import { climbingHand,mantleHand } from "./climbing.js";
import { followGrip } from "./work.js";
import { workingHand } from "./working-hands.js";
import { swimHand } from "./swimming.js";

function performer(j){
  const m={distance:0,moving:0,sitting:0};
  return ()=>{
    j.tick(1/60);
    const s=j.snapshot();s.dt=1/60;
    advanceGait(m,s);
    const b=bodyPose(s,m);
    followGrip(s,b);
    return {s,m,b};
  };
}
const world=(s,[x,y])=>[s.actorWorldX+x*s.facing,s.floorY+y];
async function startAt(scene,x){
  const { play }=await enter(scene), saved=play.save();
  return freshJourney({...saved,actorWorldX:scene*960+x,feetY:null,posture:undefined});
}
function work(g,id,x,y){
  const j=g.play,frame=performer(j),strokes=[];
  g.grip(id);g.tap(x,y);
  for(let i=0;i<650;i++){
    const {s,m,b}=frame(),a=s.action;
    if(!a?.contacted || a.hands!==2 || a.phase!=="operate")continue;
    const near=workingHand(s,b,false),far=workingHand(s,b,true);
    const feet=[footFor(s,m,false),footFor(s,m,true)];
    if(feet.some(f=>f.planted)){
      const reach=Math.hypot(far[0]-b.shoulder[0]+2.5,far[1]-b.shoulder[1]-1);
      const spread=Math.hypot(near[0]-far[0],near[1]-far[1]);
      strokes.push({lean:b.lean,spread,reach,dx:s.locomotion.vx*s.facing});
    }
  }
  return strokes;
}

test("the opening load draws Mara backwards while a forward shove on the row bench takes her shoulder over the working hand",async()=>{
  const g=await enter(0),pig=work(g,0,491,286);
  assert.equal(g.item(0).state,2);
  const row=await enter(6),pushed=work(row,0,444,373);
  assert.ok(row.item(0).x>420,"the bench must respond to the forward shove");
  const rear=pig.filter(p=>p.dx < -5),front=pushed.filter(p=>p.dx>5);
  assert.ok(rear.length>25 && front.length>12);
  const mean=a=>a.reduce((sum,p)=>sum+p.lean,0)/a.length;
  assert.ok(mean(front)-mean(rear)>.22,"push and backing strain must displace the shoulders differently");
  for(const strokes of [rear,front])assert.ok(strokes.filter(p=>p.spread>=7 && p.reach<38.1).length>10,
    "both wrists must bear on separate reachable points during work on planted boots");
});

function stopOnRail(j,step){
  j.walk(775,373);
  for(let i=0;i<160 && j.wasm.actor_get(4)!==5;i++)step();
  assert.equal(j.wasm.actor_get(4),5);
  j.interruptWalk();
  let anchor;
  for(let i=0;i<22;i++){
    const {s,b}=step(),far=world(s,climbingHand(s,b,true)),free=world(s,climbingHand(s,b,false));
    if(anchor)assert.ok(Math.hypot(far[0]-anchor[0],far[1]-anchor[1])<.02);
    anchor=far;
    assert.ok(far[1]<s.floorY+b.shoulder[1]-7 && free[1]>far[1]+12);
  }
}

test("the resting hand bears the stopped company on the rail and stays down through the first planted boot",async()=>{
  const j=await startAt(0,710),step=performer(j);
  stopOnRail(j,step);
  j.walk(775,373);
  let palms=0,sole=0;
  for(let i=0;i<180;i++){
    const {s,m,b}=step();
    if(s.locomotion.mode===6){
      const far=world(s,climbingHand(s,b,true));
      if(Math.abs(far[1]-373)<.2 && s.floorY<384)palms++;
    }
    if(m.rising>.83){
      const boot=footFor(s,m,false),palm=world(s,mantleHand(s,b,[7,-38],m));
      if(Math.abs(palm[1]-373)<2 && s.floorY+boot.y+4.1<374)sole++;
    }
  }
  assert.ok(palms>5 && sole>0,"a bracing palm must survive until the upstairs shoe lands");
  assert.equal(j.floorY,373);
});

test("Mara sculls at her waterline, stretches forward on a travelling stroke and tucks her heels before the submerged bed",async()=>{
  const j=await startAt(28,456),step=performer(j),home=28*960;
  const level=j.wasm.actor_get(9);
  j.walk(home+456,level+22);
  let idle;
  for(let i=0;i<130;i++)idle=step();
  assert.equal(idle.b.mode,7);
  assert.ok(idle.s.floorY+idle.b.shoulder[1]-12<idle.s.locomotion.localWaterline);
  const parked=[false,true].map(f=>world(idle.s,swimHand(idle.s,idle.b,f)));
  assert.ok(parked.every(([,y])=>Math.abs(y-level)<15));
  j.walk(home+600,level+65);
  let extended=0,descending=0,submerged=0;
  for(let i=0;i<135;i++){
    const {s,b,m}=step();
    if(b.mode!==7)continue;
    const hand=swimHand(s,b,false);
    if(s.locomotion.vy>12 && b.lean>idle.b.lean+.24)descending++;
    if(s.floorY+b.shoulder[1]-12>s.locomotion.localWaterline+4)submerged++;
    if(s.locomotion.vx>45 && hand[0]>b.shoulder[0]+17)extended++;
    const foot=footFor(s,m,true);
    const bed=s.terrain.find(p=>p.kind===4 && s.actorWorldX+foot.x>=p.left && s.actorWorldX+foot.x<=p.right);
    if(bed)assert.ok(s.floorY+foot.y+3.9<=Math.max(bed.y0,bed.y1));
  }
  assert.ok(extended>4 && descending>5 && submerged>5,"a deep stroke should carry Mara's cheek under the surface");
});
