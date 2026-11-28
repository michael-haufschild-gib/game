import assert from "node:assert/strict";
import test from "node:test";
import { createDistantCues,settledCue } from "./cues.js";
import { hand,at } from "./hands.js";
import { rowPose } from "./row.js";
import { passagePose } from "./passengers.js";
import { shorePose } from "./banks.js";
import { writersPose } from "./writing.js";
import { streetPose } from "./square.js";
import { stockingPose } from "./stocking.js";
import { enter,freshJourney } from "../../game/testing/gestures-fixture.mjs";

function cue(beat,mechanical=1,choices=[]) {
  return {beat,mechanical,choices,time:1.35,reduced:false};
}
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

test("a witnessed charge reaches the passenger after the handover, and a return has no second disembarkation", () => {
  const direction=createDistantCues(new Set([27]));
  const state=(time,performed)=>direction.observe({scene:27,time,drama:{performed},complete:true});
  let response=state(4,2);
  const before=passagePose(response);
  response=state(4.1,3);
  assert.equal(passagePose(response).first.x,before.first.x,"the patron cannot jump ahead on the handover frame");
  for(let t=4.3;t<=6.1;t+=.2)response=state(t,3);
  const crossing=passagePose(response);
  assert.ok(crossing.first.x< -18 && crossing.first.x> -53);
  const arrived=passagePose(state(35,3));
  assert.equal(at(arrived.first,arrived.first.feet[0])[1],9,"the passenger puts his weight on the lower landing");
  assert.ok(arrived.shoe[1]<before.shoe[1],"the man on the pan raises his heel to the cloth");
  assert.ok(distance(arrived.cloth,hand(arrived.boy))<.001);
  assert.equal(state(36,3).beat,3);
});

test("the seated relatives answer the girl’s chosen paper player, and lower their hands when she closes the board", () => {
  const wait=rowPose(cue(0,0)),reed=rowPose(cue(3,1,[0,0,0])),bow=rowPose(cue(3,1,[0,0,1]));
  assert.ok(reed.woman.dip>wait.woman.dip+9);
  assert.ok(distance(hand(reed.woman),reed.coat)<.001);
  assert.ok(bow.fiddle && !reed.fiddle);
  assert.ok(distance(hand(reed.man),hand(bow.man))>3,"the bow travels across the body; the cane has a narrower fingering");
  assert.equal(rowPose(cue(4,1,[0,0,1])).hears,0);
});

test("two opposite breaths begin on Neri’s spoon and stop together when Ada gathers the towel", () => {
  assert.equal(shorePose(cue(1)).woman.jaw,0);
  const left=shorePose({...cue(2),time:1.5}),right=shorePose({...cue(2),time:3.6});
  assert.ok(left.woman.jaw>.9 && left.man.jaw<.15);
  assert.ok(right.man.jaw>.9 && right.woman.jaw<.1);
  assert.ok(distance(hand(left.man),hand(right.man))>9,"the cap lifts with the second phrase");
  for(const t of [1.5,3.6]) {
    const silent=shorePose({...cue(3),time:t});
    assert.equal(silent.woman.jaw+silent.man.jaw,0);
  }
});

test("the two neighbours keep physical custody of a trembling sheet while the two names are actually written", () => {
  const room={progress:0},shaking=writersPose(room,cue(0,0));
  const first=writersPose({progress:1},cue(0,.44)),second=writersPose({progress:1},cue(0,.75));
  assert.ok(shaking.corners[0][1]<first.corners[0][1]-4);
  assert.ok(distance(hand(first.near),first.corners[0])<.001);
  assert.ok(distance(hand(first.far),first.corners[1])<.001);
  assert.ok(first.first>0 && first.first<1 && first.other===0);
  assert.ok(second.first===1 && second.other>0 && second.other<1);
  const a=writersPose({progress:1},cue(3,1,[0,0,0])),b=writersPose({progress:1},cue(3,1,[0,0,1]));
  assert.ok(distance(hand(a.far),a.corners[1])>6);
  assert.ok(distance(hand(a.near),a.corners[0])<.001);
  assert.ok(a.near.nod<b.near.nod-.45,"one woman listens to the reader; the other version bends over the old mark");
});

test("on the last paving the hand, page, cup and shoe take turns bearing the paper", () => {
  const holding=streetPose(cue(.61)),rest=streetPose(cue(4));
  assert.ok(distance(hand(holding.boy),holding.grip)<.001);
  assert.ok(rest.vessel[0]>rest.page[0][0] && rest.vessel[0]<rest.page[1][0]);
  assert.ok(rest.stamp[0]>=rest.page[0][0] && rest.stamp[0]<=rest.page[1][0]);
  assert.ok(rest.vessel[0]-rest.stamp[0]>11,"cup and heel must hold separate corners");
  assert.ok(rest.bell[0]>rest.second[0][0] && rest.bell[0]<rest.second[1][0]);
  assert.ok(distance(hand(rest.seller),rest.vessel)>10,"the cup stays down when the fruit seller lets go");
});

test("the boy protects a stocking on the genuinely ill-trimmed hoist, lowers it onto the trestle and keeps it there on reload", async () => {
  const cut=await enter(42);
  const watch=(play)=>{
    const room=play.snapshot();
    return stockingPose(room,settledCue({...room,reducedMotion:true}));
  };
  const waiting=watch(cut.play);
  cut.dock(1,5);cut.move(2,310,403);cut.wait(4);
  const unsteady=watch(cut.play);
  assert.ok(unsteady.safe<.5,"a travelling but badly heeled plank cannot accept the dry foot");
  cut.move(0,cut.item(3).x+17.4,cut.item(0).y);cut.wait(5);cut.proof(6);
  const landed=watch(cut.play),restored=watch(await freshJourney(cut.play.save()));
  assert.ok(landed.safe>.9 && landed.heel[1]>waiting.heel[1]+8);
  assert.ok(landed.peel===1 && restored.peel===1);
  assert.ok(distance(restored.heel,landed.heel)<.1);
});

function takeMark(play,choice) {
  const s=play.snapshot(),m=s.drama.marks[choice];
  assert.ok(m,"the corresponding human cue must be reachable on the ordinary stage");
  play.down(s.origin+m.x,m.y,8);play.up(s.origin+m.x,m.y);
  for(let i=0;i<1800 && play.drama.exchange;i++)play.tick(1/60);
  assert.equal(play.drama.exchange,null);
}

test("the backward paper shop retains the daughter’s reading alongside Neri’s two names through real gestures and a reload", async () => {
  const folds=await enter(52),play=folds.play;
  takeMark(play,0);takeMark(play,0);takeMark(play,0);
  const before=play.snapshot();
  assert.equal(before.drama.performed,3);
  assert.equal(writersPose(before,settledCue(before)).first,0,"the reading alone cannot open the proof");
  folds.move(0,463,375);folds.move(1,541,349);
  [454,526,596].forEach((x,i)=>folds.move(i+3,x,356));
  assert.equal(folds.item(6).interactive,false);
  folds.move(2,643,387);folds.proof(6);
  const recovered=(await freshJourney(play.save())).snapshot();
  const after=writersPose(recovered,settledCue(recovered));
  assert.deepEqual(recovered.drama.choices,[0,0,0]);
  assert.ok(after.first===1 && after.other===1 && after.release===1);
  assert.ok(after.near.nod<0,"the neighbour holding the signed sheet looks up at the reader");
});

test("reduced motion preserves a different held action for each river cue and keeps both singers steady", () => {
  const director=createDistantCues(new Set([34]));
  function bank(performed,time) {
    const f=director.observe({scene:34,time,reducedMotion:true,drama:{performed}});
    return shorePose(f);
  }
  const before=bank(1,1),on=bank(2,1.03),later=bank(2,1.43),off=bank(3,1.45);
  assert.equal(before.woman.jaw,0);
  assert.ok(on.woman.jaw>.7 && on.man.jaw>.7);
  assert.deepEqual(hand(on.woman),hand(later.woman),"the washer's apron stays at the sung line in reduced motion");
  assert.ok(off.woman.jaw===0 && distance(hand(off.man),hand(on.man))>8);
});
