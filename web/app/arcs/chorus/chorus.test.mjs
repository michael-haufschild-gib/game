import assert from "node:assert/strict";
import test from "node:test";
import { enter, freshJourney, Gestures, physicalWalk, fitting } from "../../game/testing/gestures-fixture.mjs";
import { hearEnding, investigate, rehearse } from "./gesture-fixture.mjs";

function arrive(play,scene){
  physicalWalk(play,scene*960+248);
  return new Gestures(play,scene);
}
test("the accusation can be tested by touch; the retained archive permission yields two distinct live public performances after reopening",async()=>{
  const {play:old}=await enter(63);
  const sounds=[];
  const play=await freshJourney(old.save(),e=>{if(e.type==="resonance")sounds.push(e);});
  const wrong=arrive(play,36);
  assert.equal(fitting(wrong,1017).interactive,false);
  for(const scene of [7,10,12]){arrive(play,scene);investigate(play,scene);}
  assert.ok(sounds.every(e=>e.gain>0&&e.gain<=1&&e.hz>=110&&e.hz<=165));
  assert.ok(sounds.some(e=>e.reflected&&e.worldX===7*960+755));
  assert.ok(sounds.some(e=>e.voice==="tenor"&&e.area===12&&!e.reflected));
  const prior=play.save();
  for(const route of [1,2]){
    const arrangement=await freshJourney(prior);
    arrive(arrangement,36);
    investigate(arrangement,36,route);
    const press=arrive(arrangement,54);
    rehearse(press);
    const ready=await freshJourney(arrangement.save());
    const square=arrive(ready,63);
    hearEnding(square,route);
    const end=await freshJourney(ready.save());
    assert.equal(end.narrative,ready.narrative);
    assert.deepEqual(end.snapshot().drama.chorus.rakes.map(r=>r.strokes),ready.snapshot().drama.chorus.rakes.map(r=>r.strokes));
    assert.equal(fitting(new Gestures(end,63),1022).interactive,route===1);
  }
});
