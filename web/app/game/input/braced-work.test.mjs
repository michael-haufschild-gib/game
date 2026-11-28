import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney } from "../testing/gestures-fixture.mjs";

function until(play,done,reason) {
  for(let frame=0;frame<2400;frame++) {
    play.tick(1/60);
    if(done())return;
  }
  const p=play.snapshot();
  assert.fail(reason+" "+JSON.stringify({x:p.actorX,y:p.floorY,mode:p.locomotion.mode,action:p.action}));
}

test("a swimmer approaches the reaction ferry from the east and must gain the gunwale or the landing before touching its heavy tiller",async()=>{
  const g=await enter(28),p=g.play,w=p.wasm;
  g.tap(468,477);
  until(p,()=>w.actor_get(4)===7 && p.trail.x>g.origin+444,"the swimmer must reach open water");
  const blade=w.meter(5);
  g.grip(1);
  const rudder=g.item(1);
  g.tap(rudder.x,g.item(3).y-23);
  let swimming=0,gripped=false;
  until(p,()=>{
    const mode=w.actor_get(4),a=p.input.action;
    if(!gripped && mode>=3 && mode<=7) {
      if(mode===7)swimming++;
      assert.equal(a?.held,false);
      assert.equal(w.meter(5),blade,"the rudder moved without a footing");
      assert.equal(a.pose().hands,0);
    }
    if(a?.held && !gripped) {
      gripped=true;
      assert.ok(mode<=2);
      const x=p.trail.x-g.origin;
      assert.ok(p.trail.supportScene===28 || x<=305 && Math.abs(p.trail.feet-377)<3);
      assert.equal(a.pose().hands,2);
    }
    return !a && gripped;
  },"the tiller should respond to a worker with a purchase");
  assert.ok(swimming>3 && w.meter(5)<.2);
});

const climbing=mode=>mode===5 || mode===6;
const hauling=(a,p,mode)=>a.held && a.line && mode<=2 && p.trail.feet<379;
test("Mara leaves the lead on its line while she mantles the fly gallery, then hauls it onto the same landing",async()=>{
  const g=await enter(0),p=g.play,w=p.wasm;
  g.grip(0);g.tap(735,338);
  let hanging=0,initial,highest,working=false;
  until(p,()=>{
    const a=p.input.action,mode=w.actor_get(4),prop=g.item(0);
    if(a?.held && climbing(mode) && a.line) {
      const pose=a.pose();
      assert.equal(pose.hands,0);
      assert.equal(pose.tool,"belay");
      assert.ok(prop.x<736,"unsupported hands brought the lead up the stairs");
      initial??={x:prop.x,y:prop.y};highest=prop.y;
      assert.ok(Math.abs(prop.x-initial.x)<.1);
      hanging++;
    }
    if(a && hauling(a,p,mode)) {
      assert.equal(a.pose().tool,"haul-line");
      assert.equal(a.pose().hands,2);
      if(initial && prop.y<initial.y-10)working=true;
    }
    return working && !p.input.action;
  },"Mara must climb clear and take the weight from above");
  assert.ok(hanging>=5 && highest>=initial.y);
  assert.equal(p.trail.feet,373);
  g.dock(0,1);
  assert.equal(g.item(0).state,2,"a wrong landing must leave the original cradle usable");
});

test("the light painter is still carried and belayed across the river to its downstream mooring",async()=>{
  const g=await enter(28),p=g.play;
  const bank=g.item(5);
  g.grip(0);g.tap(bank.x,bank.y);
  let held=false,working=0,freeClimb=0;
  until(p,()=>{
    const a=p.input.action;
    if(a?.held) {
      held=true;
      const pose=a.pose(),mode=p.wasm.actor_get(4);
      assert.ok(pose.hands<=1,"a light painter must leave a spare hand");
      if(mode===7 && pose.hands===1)working++;
      if((mode===5 || mode===6) && pose.tool==="belt")freeClimb++;
    }
    return held && !a;
  },"the actual mooring rope must reach the next bollard");
  assert.ok(working+freeClimb>0);
  assert.ok(Math.abs(g.item(0).x-bank.x)<.1);
});

test("the clerk's street landing bears Mara above the old inlet, and the same point still admits a swimming return",async()=>{
  const g=await enter(55),p=g.play,x=g.origin+130;
  g.tap(130,423);
  until(p,()=>p.trail.supportScene===55 && Math.abs(p.trail.x-x)<.1,"Mara should walk onto the stool landing");
  const dry=p.save();
  assert.equal(dry.feetY,423);
  const standing=await freshJourney(dry);
  assert.equal(standing.trail.supportScene,55);
  g.tap(90,467);
  until(p,()=>p.wasm.actor_get(4)===7 && p.floorY>465,"the narrow opening at the end of the timber must admit the swimmer");
  p.walk(x,468);
  until(p,()=>Math.abs(p.trail.x-x)<.1 && p.floorY>465,"Mara should swim below the same landing");
  const wet=p.save();delete wet.posture.support;
  const old=await freshJourney(wet);old.tick(1/60);
  assert.equal(old.wasm.actor_get(4),7);
  assert.equal(old.trail.supportScene,-1);
  assert.ok(old.floorY>450&&Math.abs(old.trail.x-standing.trail.x)<3);
});
