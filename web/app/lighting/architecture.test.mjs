import assert from "node:assert/strict";
import test from "node:test";
import { houseFixtures } from "./architecture.js";
import { beamAt,fluxAt } from "./projection.js";
import { sourcesOf } from "../effects/airborne/sources.js";
import { lightsInView } from "./incident.js";
import { shutterSound } from "../scenery/practicals/shutter-sound.js";

test("approaching a box draws its keeper to the shutter while an unanswered box keeps its narrow spill",()=>{
  const room={scene:0,origin:0,boxKeepers:true,started:true,actorX:240};
  const closed=houseFixtures(room),called=houseFixtures({...room,houseCall:{afterStrike:.77}});
  const close=houseFixtures({...room,actorX:700});
  const read=houseFixtures({...room,actorX:700,lowerRowNamed:true});
  assert.ok(called[0].lamp[3]>closed[0].lamp[3]*1.7);
  assert.ok(close[0].lamp[3]>closed[0].lamp[3]*1.6);
  assert.ok(close[0].lamp[0]<closed[0].lamp[0],"the remaining centre must move away from the eastern jamb as the panel folds back");
  assert.deepEqual(called[1],closed[1]);
  assert.ok(read[1].lamp[3]>close[1].lamp[3]*2.8);
  assert.deepEqual(read[0],close[0]);
});

test("separate arches above the flood lock admit separate shafts across the receiving wall",()=>{
  const light=houseFixtures({scene:32})[0],[x,y]=light.lamp;
  const slope=light.shape[2],along=[x+125*slope,y+125],away=[x-125*slope,y+125];
  assert.ok(beamAt(...along,light.lamp,light.shape)>1);
  assert.ok(fluxAt(...along,light.lamp,light.shape)>fluxAt(...away,light.lamp,light.shape)*3.1);
  const [west,east]=houseFixtures({scene:32}).slice(1);
  assert.ok(west.lamp[0]<x && east.lamp[0]>x);
  const source=lightsInView({scene:32,locations:[{origin:32*960,scene:32}],time:0},32*960-121)[0];
  assert.ok(Math.abs(source.lamp[0]-(x+121))<1e-6);
  assert.equal(beamAt(along[0]+121,along[1],source.lamp,source.shape),beamAt(...along,light.lamp,light.shape));
});

test("warm glass admits sunlight without emitting sparks; a furnace in the same bay still sheds them",()=>{
  const rooms=[43,44].map(scene=>({scene,origin:scene*960}));
  const fire=r=>sourcesOf([r],{x:r.origin,w:960}).filter(s=>s.kind==="cinder");
  assert.deepEqual(fire(rooms[0]),[]);
  const sparks=fire(rooms[1]),[burner,sky]=houseFixtures(rooms[1]);
  assert.equal(sparks.length,1);
  assert.ok(Math.abs(sparks[0].x-rooms[1].origin-burner.lamp[0])<3);
  assert.ok(Math.abs(sparks[0].x-rooms[1].origin-sky.lamp[0])>100);
  const [stove,ice]=houseFixtures({scene:56});
  assert.ok(stove.flame>.8 && ice.flame<.1);
  assert.deepEqual(houseFixtures({scene:56,kitchenExtinguished:true}),[ice]);
});

test("the two gallery keepers answer the falling bell separately, then answer a return up the aisle",()=>{
  const sound=shutterSound(),heard=[];
  const stage=(x,afterStrike)=>({scene:0,origin:0,actorX:x,started:true,houseCall:{afterStrike}});
  const hear=(x,time)=>sound(stage(x,time),(...strike)=>heard.push(strike));
  hear(250,-1);hear(250,.53);hear(250,.67);
  assert.deepEqual(heard.map(n=>n[2]),[681]);
  hear(250,1.08);hear(250,1.19);
  assert.deepEqual(heard.map(n=>n[2]),[681,748]);
  hear(250,2.9);hear(700,3.2);hear(700,4);
  assert.deepEqual(heard.map(n=>n[2]),[681,748,681,748]);
  const restored=shutterSound();
  restored(stage(700,5),(...strike)=>heard.push(strike));
  assert.equal(heard.length,4,"reopening with a shutter already drawn should be quiet");
});
