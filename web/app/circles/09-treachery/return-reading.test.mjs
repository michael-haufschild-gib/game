import assert from "node:assert/strict";
import test from "node:test";
import { beginAt,finish,justBeforeSigning } from "./signing/fixture.mjs";
import { sendRoll } from "../10-square/morning/press-fixture.mjs";
import { enter,freshJourney,Gestures,physicalWalk } from "../../game/testing/gestures-fixture.mjs";

const room=960;
const stored=j=>JSON.parse(JSON.stringify(j.save()));
const reopen=j=>freshJourney(stored(j));
const machine=(j,at)=>stored(j).locations.find(entry=>entry.scene===at).machine;
const cold=/nailhead.*grey light.*kitchen.*gone/u;

function meet(j,role){
  const mark=j.snapshot().drama.marks[0];
  assert.equal(mark.role,role);
  beginAt(j,mark.x,mark.y);
  finish(j);
}

function parkSpoon(j){
  const g=new Gestures(j,57);
  g.move(4,669,375);
  g.move(0,436,386);
  g.move(1,524,386);
  g.move(2,480,255);
  const angle=(Math.atan2(-65,129)+Math.atan2(40,86))/2;
  g.move(3,609+34*Math.cos(angle),288+34*Math.sin(angle));
  g.proof(5);
}

function takeLight(g){
  g.inspect(8);
  assert.equal(g.play.kitchenExtinguished,false,"hang the lamp before releasing its keeper");
  g.move(9,743,397);
  g.move(0,589,284);
  g.wait(7);
  g.dock(1,4);
  g.wait(2);
  assert.ok(g.play.kitchenExtinguished);
}

test("the spoon stays on its earned sightline while the keeper takes the kitchen out of it",async()=>{
  const keeper=await enter(61),p=keeper.play;
  physicalWalk(p,57*room+477);
  assert.equal(p.snapshot().promptBearer,"mara");
  assert.match(p.narrative,/ordinary afternoon/u);
  parkSpoon(p);
  const settings=machine(p,57);
  physicalWalk(p,keeper.origin+254);
  takeLight(keeper);
  const released=await reopen(p);
  physicalWalk(released,58*room+229);
  assert.ok(released.snapshot().drama.players.every(actor=>actor.role!=="lucia"));
  meet(released,"sill");
  assert.match(released.narrative,/her own face in the tin/u);
  physicalWalk(released,57*room+700);
  for(const j of [released,await reopen(released)]){
    const s=j.snapshot();
    assert.match(s.narrative,cold);
    assert.ok(s.locations.every(place=>!place.promptBearer && !place.promptAt));
    assert.equal(j.rooms.retainedMeter(61,8),1);
    assert.deepEqual(machine(j,57),settings,"the light left, not Mara’s four aligned fittings");
  }
});

const returns=[
  /paper.*boot/u,
  /Mara.*(?:sheet|proof|leaf)|(?:sheet|proof|leaf).*Mara/u,
  /Ada.*(?:roll|sheet)/u,
  /shoes.*pages|Ada.*thumb/u,
  /^Ada turns the page\.$/u,
];

function checkPaper(j,turn){
  const stage=j.snapshot().drama,{leaf}=stage;
  assert.equal(stage.performed,turn);
  assert.equal(leaf.player,8,"the girl gave this leaf her left-handed fiddler");
  assert.equal(leaf.done,3);
  if(turn===0){assert.deepEqual(leaf.paper,leaf.boot);return;}
  const owner=turn===1?"mara":"ada";
  assert.equal(j.drama.memory.gifts.get("proof"),owner);
  if(owner==="ada"){
    const ada=stage.players.find(p=>p.role==="ada");
    assert.deepEqual(leaf.paper,{x:ada.touchX,y:ada.reachY});
  }else{
    assert.ok(Math.abs(leaf.paper.x-(j.trail.x-63*room))<20);
    assert.ok(leaf.paper.y<j.floorY-20);
  }
}

async function leaveAndReturn(j,turn){
  physicalWalk(j,62*room+934);
  assert.equal(j.scene,62);
  const carried=j.snapshot().drama.objects.filter(p=>p.kind==="public-roll");
  assert.equal(carried.length,Number(turn===1));
  if(turn===1){
    assert.equal(carried[0].owner,"mara");
    assert.equal(carried[0].player,8);
    assert.equal(j.drama.stage(j,63).leaf.paper,null,"her sheet was left beside a second copy in the square");
  }
  physicalWalk(j,63*room+32);
  assert.match(j.narrative,returns[turn]);
  checkPaper(j,turn);
  const resumed=await reopen(j);
  assert.equal(resumed.narrative,j.narrative,"reopening a return replayed an earlier sheet turn");
  checkPaper(resumed,turn);
  return resumed;
}

test("the street remembers whose hands hold the signed roll on each walk back into the reading",async()=>{
  let j=await justBeforeSigning(1);
  for(const role of ["silvio","child","child"])meet(j,role);
  assert.deepEqual(j.snapshot().drama.leaf.ink,[1,1]);
  physicalWalk(j,62*room+252);
  sendRoll(new Gestures(j,62));
  physicalWalk(j,63*room+61);
  checkPaper(j,0);
  j=await leaveAndReturn(j,0);
  for(const [i,role] of ["clerk","ada","sill","sill"].entries()){
    physicalWalk(j,63*room+818);
    meet(j,role);
    checkPaper(j,i+1);
    const justSpoken=await reopen(j);
    assert.equal(justSpoken.narrative,i===3?"Ada turns the page.":j.narrative);
    j=await leaveAndReturn(justSpoken,i+1);
  }
  assert.ok(j.snapshot().drama.resting);
  assert.equal(j.playtest().reachesFinalReading,true);
});
