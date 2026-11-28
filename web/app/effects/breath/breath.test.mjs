import assert from "node:assert/strict";
import test from "node:test";
import { Respiration } from "./score.js";
import { Condensation } from "./mist.js";
import { livingMouth } from "./face.js";
import { coldAt } from "./temperature.js";
import { actorPose } from "../../cast/company/actor-pose.js";
import { advanceGait } from "../../cast/company/gait/walking.js";
import { climbingHand } from "../../cast/company/gait/climbing.js";
import { workingHand } from "../../cast/company/gait/working-hands.js";
import { enter,freshJourney } from "../../game/testing/gestures-fixture.mjs";

const dt=1/60,origin=56*960;
const ground=()=>({scene:56,origin,actorX:210,actorWorldX:origin+210,facing:1,floorY:423,
  dt,started:true,witnessMara:true,locomotion:{mode:0,vx:0,vy:0,walked:0}});
const stance=()=>({distance:0,moving:0,sitting:0});

function excursion(j,score,motion){
  j.tick(dt);
  const s={...j.snapshot(),dt,witnessMara:true};
  advanceGait(motion,s);
  s.respiration=score.sample(s);
  return {s,body:actorPose(s,motion)};
}

function watchRest(s,score,duration){
  let high=0,exhales=0,previous=0;
  for(let i=0;i<duration*60;i++){
    const breath=score.sample(s);
    high=Math.max(breath.lift,high);
    if(previous===0 && breath.out>0)exhales++;
    previous=breath.out;
  }
  return {high,exhales};
}

test("a swimmer arrives winded, recovers on fixed boot marks and keeps both hands on loaded iron",async()=>{
  const {play}=await enter(28),wet=28*960;
  const j=await freshJourney({...play.save(),actorWorldX:wet+456,feetY:null,posture:undefined});
  const score=new Respiration(),motion=stance();
  j.walk(wet+610,j.wasm.actor_get(9)+65);
  let held=0;
  for(let i=0;i<110;i++){
    const {s,body}=excursion(j,score,motion);
    if(livingMouth(s,body).submerged)held++;
  }
  assert.ok(held>4,"the native stroke must actually carry her lips below the moving surface");
  const dry=ground(),recent=watchRest(dry,score,3);
  watchRest(dry,score,30);
  const rested=watchRest(dry,score,6);
  assert.ok(recent.high>rested.high+.26 && rested.high<.61);
  dry.action={phase:"operate",hands:2,contacted:true,load:.94,mode:"pull",
    contactWorldX:dry.actorWorldX+12,targetWorldX:dry.actorWorldX+16,handWorldX:dry.actorWorldX+13,
    contactY:355,targetY:352,handY:355};
  let reach,boots,high=0;
  for(let i=0;i<360;i++){
    dry.respiration=score.sample(dry);
    const body=actorPose(dry,stance()),palms=[false,true].map(f=>workingHand(dry,body,f));
    high=Math.max(high,body.shoulder[1]-(body.chest??body.shoulder)[1]);
    if(boots){assert.deepEqual(body.feet,boots);assert.deepEqual(palms,reach);}
    boots=body.feet;reach=palms;
  }
  assert.ok(high>rested.high+.45,"the pumping collar must remain visible above the anchored wrists");
});

test("a hanging climber can inhale while her bearing hand stays on its rung",async()=>{
  const {play}=await enter(0);
  const j=await freshJourney({...play.save(),actorWorldX:710,feetY:null,posture:undefined});
  const motion=stance(),lungs=new Respiration();
  j.walk(775,373);
  for(let i=0;i<160 && j.wasm.actor_get(4)!==5;i++)excursion(j,lungs,motion);
  assert.equal(j.wasm.actor_get(4),5);
  j.interruptWalk();
  let wrist,min=Infinity,max=-Infinity;
  for(let i=0;i<195;i++){
    const {s,body}=excursion(j,lungs,motion);
    const at=climbingHand(s,body,true),face=livingMouth(s,body);
    if(wrist)assert.deepEqual(at,wrist);
    wrist=at;min=Math.min(min,face.y);max=Math.max(max,face.y);
  }
  assert.ok(max-min>.36,"her mouth and collar must move above a still palm");
});

test("Silvio tries the gesture once in sight of Mara and the air comes only from her",()=>{
  const s=ground(),lungs=new Respiration(),air=new Condensation(),motion=stance();
  s.companion={x:135,facing:1,vx:0};
  let copies=0,previous=0,fromLips=0,late=0;
  for(let i=0;i<18*60;i++){
    s.respiration=lungs.sample(s,air.clouds);
    const mara=actorPose(s,motion),guide={...s,actorWorldX:origin+135,witnessMara:false};
    const silvio=actorPose(guide,stance()),amount=silvio.shoulder[1];
    const current=s.respiration.copy;
    if(previous===0 && current>0)copies++;
    previous=current;
    if(current>.8)assert.ok(amount<mara.hip[1]-31.5);
    assert.equal(livingMouth(guide,silvio),null);
    const p=livingMouth(s,mara);
    const cloud=air.update(s,p).at(-1);
    if(cloud?.age===0){fromLips++;assert.deepEqual([cloud.x,cloud.y],[p.x,p.y]);}
    if(i>900 && cloud?.depth>.05)late++;
  }
  assert.equal(copies,1);
  assert.ok(fromLips>15 && late>8,"Mara goes on breathing through the long silence after his one attempt");
});

test("cold condensate keeps its old direction when she turns and clears after immersion, morning or reduced motion",()=>{
  const s=ground(),air=new Condensation();
  s.respiration={out:1,effort:.8};
  const right={x:s.actorWorldX+13,y:332,nx:1,ny:0,submerged:false};
  for(let i=0;i<36;i++)air.update(s,right);
  const oldest=air.clouds[0],before=oldest.x,count=air.clouds.length;
  const under={...right,nx:-1,submerged:true};
  for(let i=0;i<8;i++)air.update(s,under);
  assert.equal(air.clouds.length,count);
  assert.ok(oldest.x>before && oldest.y<332);
  for(let i=0;i<95;i++)air.update(s,under);
  assert.equal(air.clouds.length,0);
  for(let i=0;i<40;i++)air.update(s,right);
  const last=air.clouds[0],at=last.x;
  s.reducedMotion=true;
  for(let i=0;i<36;i++)air.update(s,right);
  assert.equal(last.x,at);assert.equal(air.clouds.length,0);
  s.reducedMotion=false;
  for(let i=0;i<100;i++)air.update(s,{...right,x:63*960+140});
  assert.equal(air.clouds.length,0);
});

test("the remembered range changes the light, while the handheld wick and thawing pane temper the wet air",async()=>{
  const {play}=await enter(56),room=play.snapshot().locations.find(r=>r.scene===56);
  const pane=room.props[7],x=origin+pane.x,y=pane.y;
  const cold=coldAt(room,x,y);
  assert.equal(coldAt({...room,kitchenExtinguished:true},x,y),cold);
  const glass={...room,props:room.props.map((p,i)=>i===7?{...p,angle:0}:p)};
  assert.ok(coldAt(glass,x,y)<cold-.35);
  const lamp={...room,practicals:[[pane.x,pane.y+5,210,1.35,1,1]]};
  assert.ok(coldAt(lamp,x,y)<.05 && coldAt(lamp,x+180,y)>.9);
});
