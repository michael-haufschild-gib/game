import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,Gestures,physicalWalk,shown as fitting } from "../../../game/testing/gestures-fixture.mjs";
import { threadDrum } from "../promptwalk/drum-rehearsal.mjs";
import { atShoulder,haul,lend,wait,wing } from "./rehearsal.mjs";

test("a returning Mara feels the full shoulder, sends its water into the existing pool and gives the same iron across the grade",async()=>{
  const g=await atShoulder(),j=g.play,s=()=>j.roofseam.snapshot(13),calls=[];
  const touch=j.wet.touch.bind(j.wet);
  j.wet.touch=(x,y,force,datum)=>{
    const done=touch(x,y,force,datum);
    if(done&&x===wing+152&&datum===432)calls.push(force);
    return done;
  };
  lend(g);assert.equal(s().phase,1);
  haul(g,true);wait(g,a=>a.load<.14&&a.landing>.26,"The sewn hem never ran clear");
  assert.ok(calls.length>0);
  const west=s();
  lend(g);
  wait(g,a=>a.phase===4&&a.x< -38,"A living coal never left the west grate");
  const travel=j.save(),resumed=await freshJourney(travel);
  assert.deepEqual(resumed.roofseam.save(),travel.roofseam);
  const next=new Gestures(resumed,13);
  const xs=[];
  wait(next,a=>{xs.push(a.x);return a.phase===7;},"The fire never reached Mina");
  assert.ok(xs.some(x=>x<0)&&xs.some(x=>x>0));
  assert.ok(xs.every((x,i)=>!i||Math.abs(x-xs[i-1])<1));
  assert.ok(west.sill(-68)<west.sill(0)-10&&resumed.findings.has(13));
  physicalWalk(resumed,wing+90);
  assert.ok(resumed.snapshot().roofseam.heat>.65);
  assert.equal(resumed.findings.has(14),false);
});

test("old passage never invents a coal, and a thumb on cold iron allows a new hot crossing",async()=>{
  const g=await atShoulder(),j=g.play;
  haul(g,true);wait(g,s=>s.load<.14,"Tilde is still holding the roof");
  lend(g);haul(g,false);
  wait(g,s=>s.phase===5,"Rain never struck the pan crossing the bad fall");
  const cold=j.save();assert.ok(cold.roofseam.fields[11]===1);
  haul(g,true);
  const hand=j.roofseam.snapshot(13).hand[0];
  const bank=hand<0?13:14;
  physicalWalk(j,wing+(bank===13?-29:19));
  const back=new Gestures(j,bank),wrist=fitting(back,3603);back.inspect(wrist.id);
  wait(g,s=>s.phase===7,"Tilde could not recover the wet iron");
  const old={...j.save()};delete old.roofseam;
  const former=await freshJourney(old);
  physicalWalk(former,wing-65);former.tick(.1);
  assert.equal(former.roofseam.snapshot(13).phase,1);
  assert.equal(former.roofseam.snapshot(13).heat,0);
  assert.equal(former.findings.has(13),true);
});

test("arrival at the final wind room leaves the ordinary high sill and both new fittings covered until the existing duet has been heard",async()=>{
  const g=await enter(13),j=g.play;
  physicalWalk(j,wing-150);
  assert.equal(j.roofseam.snapshot(13),null);
  assert.equal(fitting(g,3600),undefined);
  assert.equal(j.findings.has(13),false);
  assert.equal(j.drama.finished(13),false);
  const drum=threadDrum(j);drum.inspect(4);drum.wait(2.1);drum.proof(5);
  physicalWalk(j,wing-116);
  assert.equal(j.findings.has(13),true);
  assert.equal(j.roofseam.snapshot(13),null);
  for(let i=0;i<5&&!j.drama.finished(13);i++){
    const mark=j.snapshot().drama.marks.find(m=>!m.quiet);
    assert.ok(mark,"The original returning ribbon lost its dramatic handhold");
    g.tap(mark.x,mark.y);
    for(let f=0;f<10000&&j.drama.exchange;f++)j.tick(1/60);
  }
  assert.ok(j.drama.finished(13));
  physicalWalk(j,wing-79);j.tick(.05);
  assert.equal(j.roofseam.snapshot(13).phase,1);
  assert.equal(fitting(g,3602).visible,true);
});
