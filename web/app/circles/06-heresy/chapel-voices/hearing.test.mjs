import assert from "node:assert/strict";
import test from "node:test";
import { enter,freshJourney,physicalWalk } from "../../../game/testing/gestures-fixture.mjs";
import { captionText,chapelReading } from "./reading.js";
import { chapelSites,chapelTransfer } from "./room.js";

test("the ear of a woman walking up the nave finds the reader; browsing, waiting and reopening there stay quiet",async()=>{
  const g=await enter(36),score=chapelReading();
  const hear=(state,time)=>score.advance({...state,time,reducedMotion:true});
  const first=g.play.snapshot();
  assert.deepEqual(hear(first,0).cues,[]);
  assert.deepEqual(hear({...first,cameraX:g.origin+833},2).cues,[]);
  physicalWalk(g.play,g.origin+776);
  const close=g.play.snapshot(),voice=hear(close,5);
  assert.deepEqual(voice.cues,["voice"]);
  assert.match(captionText(voice.caption),/the gallery was clear/u);
  assert.ok(voice.sites.mouth[0]-voice.sites.ear[0]>30);
  assert.equal(hear(close,12).caption,null);
  const reload=await freshJourney(g.play.save());
  score.clear();assert.deepEqual(hear(reload.snapshot(),0).cues,[]);
  assert.deepEqual(hear(reload.snapshot(),8).cues,[]);
});

test("a bright card alone cannot interrupt her; the actual gap stops her fingers and two different leaves answer the clasp",async()=>{
  const g=await enter(36),score=chapelReading();
  let time=0;
  const hear=()=>score.advance({...g.play.snapshot(),time:++time,reducedMotion:true});
  hear();g.move(3,371,329);hear();
  g.dock(4,6);const pinned=hear();
  assert.equal(g.item(4).state,2);
  assert.ok(pinned.reciting && !pinned.cues.includes("hush"));
  g.move(2,687,365);hear();
  g.move(0,603,217);const opened=hear();
  assert.ok(opened.cues.includes("vent"));
  assert.equal(opened.sites.clevis[1],g.item(0).y-43);
  g.move(1,414,372);g.wait(4);hear();
  g.move(3,373,316);g.wait(2);
  const sight=hear();
  assert.ok(g.item(5).interactive);
  assert.ok(!sight.reciting && sight.cues.includes("hush"));
  assert.equal(hear().cues.length,0);
  g.proof(5);const leaves=hear();
  assert.deepEqual(leaves.cues,["original","copy"]);
  assert.ok(leaves.sites.slip[0]-leaves.sites.clasp[0]>175);
  const restored=await freshJourney(g.play.save()),again=chapelReading();
  assert.equal(again.advance({...restored.snapshot(),time:0}).caption,null);
  physicalWalk(restored,g.origin+823);
  assert.deepEqual(again.advance({...restored.snapshot(),time:8}).cues,[]);
});

test("the hinged red door blocks a listener below it while the same ray over its lintel carries",async()=>{
  const g=await enter(36);
  g.move(2,725,365);physicalWalk(g.play,g.origin+666);
  const open=chapelSites(g.play.snapshot());
  g.move(2,687,365);
  const closed={...open,panel:chapelSites(g.play.snapshot()).panel};
  const bright=chapelTransfer(open,"mouth"),dull=chapelTransfer(closed,"mouth");
  assert.ok(bright.gain>dull.gain*1.3 && bright.cutoff>dull.cutoff*1.24);
  const upper={...open,ear:[open.ear[0],280]};
  assert.deepEqual(chapelTransfer(upper,"mouth"),chapelTransfer({...upper,panel:closed.panel},"mouth"));
});

test("walking in halfway through a finger stroke catches the next outward reading; standing beside the winding page cannot start a second voice",async()=>{
  const g=await enter(36),score=chapelReading();
  score.advance({...g.play.snapshot(),time:2.8});
  physicalWalk(g.play,g.origin+764);
  const near=g.play.snapshot(),at=time=>score.advance({...near,time});
  assert.deepEqual(at(3.1).cues,[]);
  assert.deepEqual(at(4.7).cues,[]);
  assert.deepEqual(at(5.49).cues,[]);
  const onset=at(6.48);
  assert.ok(onset.sites.stroke>.55 && onset.cues.includes("voice"));
  at(11.12);
  assert.deepEqual(at(12.11).cues,[]);
});
