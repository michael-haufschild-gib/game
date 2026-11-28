import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,Gestures } from "../../../game/testing/gestures-fixture.mjs";

function focusThrough(play,ids,lastLabel){
  for(const id of ids){
    assert.ok(play.key("Tab"));
    assert.equal(play.snapshot().focusId,id);
  }
  assert.ok(play.narrative.startsWith(lastLabel),play.narrative);
}

test("Mara sees the weave, stamped words and sampling glass before her hand or the miller can tell what is in a sack",async()=>{
  const g=await enter(15),p=g.play;
  const starting=p.trail.x;
  const names=[
    "Coarse-mesh basket","Fine-mesh basket","One-stitch sack","Two-stitch sack","Three-stitch sack","Bypass gate",
    "One-stitch sack tag","Two-stitch sack tag","Three-stitch sack tag",null,"Miller’s sample glass",
    "Upstream basket hook","Weighing hook","Wooden feeder",
  ];
  for(const [id,name] of names.entries()){
    if(!name)continue;
    focusThrough(p,[id],name+".");
    assert.doesNotMatch(p.narrative,/hollow skins|hard white corners|dry pinch|original cut|signature/u);
  }
  assert.equal(p.trail.x,starting);assert.equal(p.snapshot().breadrace.pocket,0);
  g.grip(8);assert.equal(p.narrative,"Mara goes to the three-stitch sack tag.");
  g.settle(8);assert.match(p.narrative,/brass says CHAFF.*hard ticks/u);
  assert.equal(p.snapshot().breadrace.sample,0);
  const restored=await freshJourney(p.save()),work=new Gestures(restored,15);
  work.grip(10);assert.equal(restored.narrative,"Mara goes to the miller’s sample glass.");
  assert.equal(restored.snapshot().breadrace.pocket,3);
  work.settle(10);assert.match(restored.narrative,/hard white corners fall/u);
});

test("the distinct basket and hook stay named while Mara carries a real load to the keyboard destination",async()=>{
  const g=await enter(15),p=g.play;
  g.grip(0);assert.equal(p.narrative,"Mara goes to the coarse-mesh basket.");
  focusThrough(p,[1],"Place at Fine-mesh basket.");
  focusThrough(p,[2,3,4,5,6,7,8,10],"Place at Miller’s sample glass.");
  focusThrough(p,[11],"Place at Upstream basket hook.");
  p.key("Enter");g.settle(0);
  assert.equal(p.wasm.save(0),1);
  g.grip(1);assert.equal(p.narrative,"Mara goes to the fine-mesh basket.");
  focusThrough(p,[2,3,4,5,6,7,8,10,11,12],"Place at Weighing hook.");
  p.key("Enter");g.settle(1);
  assert.equal(p.wasm.save(1),2);
  const supper=await enter(14);
  supper.grip(2);
  assert.equal(supper.play.narrative,"Mara goes to the serving bowl.");
});
