import assert from "node:assert/strict";
import test from "node:test";
import { enter, freshJourney, Gestures, physicalWalk } from "../../game/testing/gestures-fixture.mjs";
import { examineFamily, hearBina, hearVera, questionVera, reviseAccount } from "./rehearsal.mjs";

function visit(play,scene) {
  physicalWalk(play,scene*960+250);
  return new Gestures(play,scene);
}
function publicReading(play) {
  for(let i=0;i<4;i++){
    const view=play.snapshot();
    const mark=view.drama.marks[0];
    play.down(view.origin+mark.x,mark.y,9);
    play.up(view.origin+mark.x,mark.y);
    for(let f=0;f<1400&&play.drama.exchange;f++)play.tick(1/60);
  }
  assert.equal(play.snapshot().drama.resting,true);
}

test("an old public reading stays complete while the family’s wrong file is investigated and corrected through real hand contact",async()=>{
  const old=await enter(63);
  publicReading(old.play);
  const formerly=old.play.save();
  delete formerly.drama.family;
  const play=await freshJourney(formerly);
  assert.equal(play.snapshot().narrative,"Ada turns the page.");
  for(const scene of [4,18,25,29,51]){
    visit(play,scene);
    examineFamily(play,scene);
  }
  const square=visit(play,63);
  questionVera(square);
  hearBina(square);
  hearVera(square);
  assert.match(play.narrative,/carter’s account still have to agree/u);
  const again=await freshJourney(play.save());
  const returned=visit(again,51);
  reviseAccount(returned);
  const jury=visit(again,63);
  hearVera(jury);
  assert.match(again.narrative,/hire of two hampers/u);
  const final=await freshJourney(again.save());
  assert.equal(final.snapshot().narrative,again.narrative);
  assert.equal(final.save().drama.family.record>>16,3);
  assert.equal(final.snapshot().drama.resting,true);
  assert.equal(final.findings.size,63);
});
