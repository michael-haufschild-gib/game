import assert from "node:assert/strict";
import { enter,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { shot } from "./shades.mjs";
import { onStage,tracePaint } from "./ink-on-stage.mjs";
import { reconstructSignal } from "../../web/app/scenery/practicals/prompt/rehearsal.mjs";

async function see(page,folder,g,at,name,material){
  physicalWalk(g.play,g.origin+at);
  await mount(page,{...g.play.save(),browsing:true},g.scene,at+14);
  await onStage(page,material);
  await frame(page,folder,name);
}
async function read(page,study,shots){
  return page.evaluate(async([key,frames])=>(await import("../tests/browser/lower-shades-probe.mjs"))[key](frames),[study,shots]);
}
async function city(page,folder){
  const g=await enter(35),closed=shot(g.play);
  g.dock(2,6);g.move(0,321,255);g.move(1,290,313);g.move(3,695,369);g.wait(2);
  const lifted=shot(g.play);
  const r=await read(page,"tomb",[closed,lifted,{...lifted,without:"recess"},{...lifted,without:"people"}]);
  assert.ok(r.horizon>9000 && r.returnWall===0 && r.hand>82 && r.outside===0,JSON.stringify(r));
  assert.ok(r.eye>6 && r.reader>25,JSON.stringify(r));
  console.log("Dis, the first reciter, and the hand below the actual marble lid",r);
  await see(page,folder,g,449,"the-book-under-the-burning-lid","buried-company");
}
async function presses(page,folder){
  const g=await enter(49);g.dock(0,4);
  const mirror=shot(g.play,{dt:1/30,advance:95});
  g.dock(0,5);g.move(1,436,385);g.proof(2);
  const clear=shot(g.play,{dt:1/30,advance:110});
  const r=await read(page,"falseFace",[mirror,clear,{...clear,without:"people"},{...clear,without:"recess"}]);
  assert.ok(r.eyehole>45 && r.people>180 && r.ditches>2500 && r.shelf===0,JSON.stringify(r));
  console.log("The mask on linen ties and the opened print shop",r);
  await see(page,folder,g,460,"a-living-eye-in-a-borrowed-face","mask-fitter");
}
async function frozen(page,folder){
  const g=await enter(56),cold=shot(g.play,{time:.7});
  g.dock(2,4);g.move(1,295,280);g.move(0,469,362);g.wait(6);
  const melt=shot(g.play,{time:.7});
  assert.ok(cold.props[8].angle>melt.props[8].angle+.6);
  const r=await read(page,"forIce",[cold,melt,{...melt,without:"people"},{...melt,without:"ice"}]);
  assert.ok(r.shoulder>350 && r.window>100 && r.facets>500 && r.otherWing===0,JSON.stringify(r));
  console.log("Light transmitted through living shoulders and thawing ice",r);
  await see(page,folder,g,486,"two-fingers-under-cocytus","frozen-clasp");
}
async function readers(page,folder){
  const g=await enter(41),j=g.play,old=await enter(40);
  reconstructSignal(g);
  const before=shot(j,{time:1.5}),mark=j.snapshot().drama.marks.find(m=>m.role==="clerk");
  g.tap(mark.x,mark.y);
  for(let f=0;f<1800 && j.drama.exchange;f++)j.tick(1/60);
  const after=shot(j,{time:1.5});
  assert.equal(after.wardrobe.confessing,true);
  const hall=await read(page,"twoReaders",[before,after,{...after,without:"people"}]);
  assert.ok(hall.page>25 && hall.neighbour>60 && hall.sameWords===0,JSON.stringify(hall));
  await see(page,folder,g,705,"one-page-folded-one-still-read","buried-company");
  physicalWalk(j,40*960+224);
  const back=shot(j,{time:1.5});
  assert.equal(back.scene,40);assert.equal(back.wardrobe.rolled,true);
  const prior=shot(old.play,{time:1.5});
  const shelf=await read(page,"returnReader",[prior,back,{...back,without:"people"}]);
  assert.ok(shelf.fold>15 && shelf.visible>50,JSON.stringify(shelf));
  console.log("The adjoining reciter continues under the same light; the earlier balcony remembers the testimony",{...hall,...shelf});
}
export async function depthsPortrait(page,folder){
  await tracePaint(page);await city(page,folder);await presses(page,folder);await frozen(page,folder);await readers(page,folder);
}
