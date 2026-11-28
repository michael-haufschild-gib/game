import assert from "node:assert/strict";
import test from "node:test";
import { Gestures, enter, freshJourney } from "../../../game/testing/gestures-fixture.mjs";
import { hitProp } from "../../../game/input/handholds.js";
import { becket } from "./wedding-horns.js";

const kind=(g,n)=>g.play.snapshot().props.find(p=>p.kind===n);

test("the car brings its travelling eye to the fixed horns while Bice's other splice remains under strain",async()=>{
  const g=await enter(11),j=g.play;
  g.inspect(5);
  assert.match(j.narrative,/skid marks the width of the chest/u);
  g.inspect(1);
  assert.match(j.narrative,/eye is still below the horns/u);
  const low=becket(j.snapshot().props);
  g.move(0,373,335);g.wait(3);
  const state=j.snapshot(),eye=becket(state.props);
  assert.ok(eye[0][1]<low[0][1]-50);
  assert.equal(state.props[1].interactive,true);
  const [x,y]=eye[3];
  assert.equal(hitProp(j.wasm,11,x,y,3,j).prop.id,1);
  g.tap(x,y);g.settle(1);
  assert.match(j.narrative,/Both platforms stay level with the sill/u);
  assert.ok(j.snapshot().windwalk.tension>.065);
  g.dock(2,5);
  const held=await freshJourney(j.save()),after=new Gestures(held,11);
  assert.equal(held.snapshot().props[2].state,2);
  assert.equal(held.snapshot().props[1].state,2);
  after.inspect(1);after.move(0,373,298);after.wait(3);
  after.proof(3);
});

test("the east reef takes strain off Bice's splice independently of the bridal lift",async()=>{
  const g=await enter(11),j=g.play;
  g.inspect(kind(g,1602).id);
  g.move(kind(g,1601).id,282,385);
  const end=kind(g,1603).id,eye=kind(g,1604).id;
  g.dock(end,eye);
  assert.match(j.narrative,/strain/u);
  const tight=j.snapshot().windwalk;
  g.move(kind(g,1600).id,112,343);g.wait(3);
  const eased=j.snapshot().windwalk;
  assert.ok(tight.tension>.065 && eased.tension<.065);
  assert.equal(g.item(1).interactive,false);
  g.dock(end,eye);
  assert.equal(j.snapshot().windwalk.branch,2);
  assert.match(j.narrative,/picks up her brush/u);
  assert.equal(g.item(1).state,0);
});

test("touching Lucia's stitched hem brings Mara up the ladder and onto the loaded boards before she takes it",async()=>{
  const g=await enter(11),j=g.play;
  g.inspect(3);assert.match(j.narrative,/above her fingers/u);
  g.move(0,373,335);g.wait(3);g.inspect(1);g.dock(2,5);g.inspect(1);
  g.move(0,373,298);g.wait(3);
  const scarf=g.item(3);
  const at=[scarf.x-18,scarf.y+7];
  assert.equal(hitProp(j.wasm,11,...at,2,j).prop.id,3);
  g.tap(...at);
  let contact=false,climbed=false;
  for(let i=0;i<1200 && !j.solved;i++){
    j.tick(1/60);
    const pose=j.input.action?.pose();
    climbed||=[5,6].includes(j.wasm.actor_get(4));
    if(pose?.phase==="reach" && pose.progress>.94){
      assert.equal(j.trail.supportScene,11);
      assert.ok(Math.abs(j.floorY-(j.wasm.prop(4,2)-5))<1.25);
      assert.ok(Math.abs(pose.handY-scarf.y)<2.5 && Math.abs(pose.handWorldX-g.origin-scarf.x)<2.5);
      contact=true;
    }
  }
  assert.ok(climbed && contact && j.solved,"both soles and her hand must arrive at the scarf");
  assert.equal(g.item(3).visible,false);
  const reopened=await freshJourney(j.save());
  assert.equal(reopened.snapshot().props[3].visible,false);
  assert.equal(reopened.trail.supportScene,11);
});
