import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,physicalWalk } from "../../game/testing/gestures-fixture.mjs";
import { atShoulder,wing } from "../../circles/02-lust/roofseam/rehearsal.mjs";
import { sendRoll } from "../../circles/10-square/morning/press-fixture.mjs";
import { threadDrum } from "../../circles/02-lust/promptwalk/drum-rehearsal.mjs";
import { railQueue } from "./footholds.js";
import { returnShift } from "../../circles/03-gluttony/hungry/fixture.mjs";

test("Silvio gives the woman hauling at the kitchen seam a clear tread and rejoins his mark when she leaves",async()=>{
  const g=await atShoulder(),j=g.play;
  g.wait(2);
  assert.ok(Math.abs(j.trail.x-j.guide.x)>=46);
  assert.ok(Math.abs(j.trail.x-(wing-81))<3);
  assert.ok(Math.abs(j.floorY-j.trail.soleHeight(j.trail.x))<1);
  physicalWalk(j,wing-234);g.wait(2);
  assert.ok(j.guide.at(13,863));
  assert.ok(j.snapshot().drama.pinnedGuide);
});

test("pressing the first morning tread turns the street without bringing Silvio inside Mara’s coat",async()=>{
  const g=await enter(62),j=g.play,join=63*960;
  sendRoll(g);physicalWalk(j,join-176);physicalWalk(j,join-118);g.wait(2.2);
  assert.equal(j.morning.snapshot(62).notch,1);
  assert.ok(Math.abs(j.trail.x-j.guide.x)>=46);
  const resume=await freshJourney(j.save());
  assert.equal(resume.guide.x,j.guide.x);
  assert.equal(resume.trail.x,j.trail.x);
  physicalWalk(resume,join-185);
  for(let i=0;i<180;i++)resume.tick(1/60);
  assert.ok(resume.guide.at(62,860));
});

test("passing a standing Mara takes two separate heel placements, survives a mid-step reload, and ends at Silvio’s speaking mark",async()=>{
  const g=await enter(13),position=g.play.trail.x;
  let j=g.play,reloaded=false,crossed=false,x=j.guide.x;
  for(let i=0;i<760;i++){
    j.tick(1/60);
    const [near,far]=j.guide.locomotion().passing;
    assert.ok(Math.abs(j.guide.x-x)<3.5);
    if(!reloaded && near===0 && far>0 && far<22){
      j=await freshJourney(j.save());
      assert.deepEqual(j.guide.locomotion().passing,[near,far]);
      reloaded=true;
    }
    if(Math.abs(j.guide.x-position)<10){
      assert.ok(Math.min(near,far)>16,"both boots must be on the back edge while the bodies cross");
      crossed=true;
    }
    x=j.guide.x;
  }
  assert.ok(reloaded && crossed);
  assert.equal(j.trail.x,position);
  assert.ok(j.guide.at(13,j.trail.gate-g.origin),"Silvio must stop on the near side of the braced flat");
  assert.equal(j.guide.at(13,863),false);
  assert.deepEqual(j.guide.locomotion().passing,[0,0]);
  const record=j.save();
  delete record.guide.tread;
  const prior=await freshJourney(record);
  assert.equal(prior.guide.x,j.guide.x);
  assert.deepEqual(prior.guide.locomotion().passing,[0,0]);
  const drum=threadDrum(j);drum.inspect(4);drum.wait(2);drum.proof(5);drum.wait(3);
  assert.ok(j.guide.at(13,863));
  assert.deepEqual(j.guide.locomotion().passing,[0,0]);
});

test("turning on the bread race walkway leaves the prompter on the same side",async()=>{
  const g=await enter(15),j=g.play,origin=15*960;
  physicalWalk(j,origin+326);g.wait(1);
  assert.ok(j.guide.x<j.trail.x-45);
  physicalWalk(j,origin+314);g.wait(1);
  assert.equal(j.trail.facing,-1);
  assert.ok(j.guide.x<j.trail.x-45);
});

test("Mara can overtake a following Silvio in either direction on the dry race walk",async()=>{
  const g=await enter(15),j=g.play,origin=15*960;
  physicalWalk(j,origin+416);g.wait(1.3);
  for(const end of [origin+275,origin+455]){
    const side=Math.sign(j.guide.x-j.trail.x);
    j.walk(end);
    let crouched=false;
    for(let i=0;i<230;i++){
      j.tick(1/60);
      if(Math.abs(j.trail.x-j.guide.x)<9)crouched||=Math.min(...j.guide.locomotion().passing)>16;
    }
    assert.ok(crouched && Math.abs(j.trail.x-end)<2);
    assert.equal(Math.sign(j.guide.x-j.trail.x),-side);
  }
});

test("Silvio waits on the supported side of the wind arch while Mara hangs and clears the lip on the same journey",async()=>{
  const g=await enter(8),j=g.play,origin=8*960,w=j.wasm;
  w.actor_restore(origin+209,470,j.trail.gate);
  w.guide_reset(origin+128,j.trail.gate);
  j.walk(origin+245,400);
  for(let i=0;i<180 && w.actor_get(4)!==6;i++)j.tick(1/60);
  assert.equal(w.actor_get(4),6);
  j.interruptWalk();g.wait(.2);
  assert.equal(w.actor_get(4),5);
  const waiting=railQueue(j,j.guide.x,origin+245,-1);
  assert.ok(waiting!==null && waiting<=origin+155 && waiting>=origin+80);
  assert.ok(j.guide.x<j.trail.x-45);
  physicalWalk(j,origin+270);g.wait(1);
  assert.ok(![5,6].includes(w.actor_get(4)) && j.trail.x>origin+267);
  assert.equal(railQueue(j,j.guide.x,origin+300,-1),null);
});

test("climbing out of the kitchen basin past a standing Mara, Silvio steps aside on the floor, not back into the water",async()=>{
  const g=await returnShift();
  g.wait(4);
  assert.ok(Math.abs(g.play.wasm.guide_get(0)-16*960-605)<5,"Silvio must reach his counter mark beyond Mara");
});
