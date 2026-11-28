import assert from "node:assert/strict";
import { enter,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { lift,lowerSwatch,pixels,pull,read,saved,tap,until,watchInk } from "./forged-ink-touch.mjs";

const closed=s=>s.desk.marks.every(n=>n<.75) && s.desk.office>9;
async function reframe(page,x){await mount(page,{...await saved(page),browsing:true},51,x);}
function braced(s){
  const {corner}=s.physical;
  const pulling=s.palms.find(([x,y])=>Math.hypot(x-corner.x,y-corner.y)<3.5);
  const margin=s.palms.some(([x,y])=>x>=623 && x<=672 && Math.abs(y-380)<3.2 &&
    Math.hypot(x-corner.x,y-corner.y)>7);
  assert.ok(pulling && margin,"One real fingertip holds the lifted skin while the other takes the paper's load "+
    JSON.stringify({palms:s.palms,corner}));
}
async function dry(page,client,folder){
  const shut=await pixels(page);
  assert.ok(closed(shut) && shut.stage.office>6 && !shut.physical.wet,JSON.stringify(shut));
  const grip=shut.physical.corner;
  await pull(page,client,2,[grip.x,grip.y],[642,359]);
  try{
    await until(page,()=>globalThis.inkRead()?.tent>.65,null,"The dry edge must tent the two papers together");
    const raised=await pixels(page);
    assert.ok(closed(raised) && raised.physical.corner.y<grip.y-6 && raised.physical.peel===0,JSON.stringify(raised));
    await frame(page,folder,"two-sheets-stick-to-the-dry-thumb");
  }finally{await lift(client);}
  await until(page,()=>globalThis.inkRead()?.tent<.03 && globalThis.inkRead()?.corner.state!==1,null,"The pair must settle");
}
async function wet(page,client){
  await reframe(page,488);
  await lowerSwatch(page,client,0);await lowerSwatch(page,client,1);
  await until(page,()=>globalThis.inkRead()?.compare>.73,null,"The two independent bands must separate");
  await reframe(page,602);
  const start=await read(page);
  await tap(page,start.pad.x,start.pad.y);
  await until(page,()=>globalThis.inkRead()?.pad.state===1,null,"Mara must take the damp pad at the trough lip");
  await tap(page,start.corner.x,start.corner.y);
  const fed=await until(page,()=>globalThis.inkRead()?.fed===1 && globalThis.inkRead().wet>.72,null,"The pad must wet the pasted edge");
  assert.ok(fed.water<start.water-.2 && fed.pad.y>fed.corner.y+8 && fed.pad.x===fed.corner.x,JSON.stringify(fed));
}
async function half(page,client,folder){
  await reframe(page,651);
  const grip=(await read(page)).corner;
  await pull(page,client,2,[grip.x,grip.y],[652,365]);
  try{
    await until(page,()=>{const p=globalThis.inkRead()?.peel;return p>.45 && p<.65;},null,"Half the paste should open");
    const s=await pixels(page),[cross,,rule]=s.desk.marks;
    assert.ok(rule>4 && cross<1 && !s.physical.pin && !s.physical.read,JSON.stringify(s));
    braced(s);
    const cast=await page.evaluate(async p=>(await import("../tests/browser/forged-ink-lamp-probe.mjs")).shadeOfInk(p),s.physical);
    assert.ok(cast.bare[0].centre>cast.bare[1].centre+3 && cast.printed.every(c=>c.area>2),JSON.stringify(cast));
    assert.ok(cast.hooded.area===0 && cast.covered.area===0,"A covered prompt wick must add no second shadow "+JSON.stringify(cast));
    await frame(page,folder,"the-old-womans-short-rule-emerges-first");
  }finally{await lift(client);}
  await until(page,()=>globalThis.inkRead()?.peel<.035,null,"An unpegged skin may settle back over the marks");
  assert.ok(closed(await pixels(page)),"Releasing the wet unpegged cover must cover all three hands again");
}
async function pinned(page,client,folder){
  const start=await read(page);
  await pull(page,client,2,[start.corner.x,start.corner.y],[632,352]);
  await lift(client);
  await until(page,()=>globalThis.inkRead()?.pin===1,null,"The lifted wet sheet must hang from the actual drying pin");
  const open=await pixels(page);
  assert.ok(open.desk.marks.every(n=>n>5) && open.desk.cx<632 && open.desk.cy<353,JSON.stringify(open));
  await tap(page,650,373);
  await until(page,()=>globalThis.inkRead()?.read===1,null,"Mara must inspect the newly exposed original");
  await reframe(page,642);
  const again=await pixels(page);
  assert.ok(again.physical.read && again.physical.pin && again.desk.marks.every(n=>n>5) && again.desk.cx<632,JSON.stringify(again));
  await frame(page,folder,"the-citys-hand-on-its-own-sheet");
}
export async function forgedInkPortrait(page,folder){
  await watchInk(page);
  const g=await enter(51);physicalWalk(g.play,51*960+602);
  await mount(page,{...g.play.save(),browsing:true},51,630);
  await until(page,()=>Boolean(globalThis.inkRead?.()),null,"The ink shop must be present");
  const client=await page.context().newCDPSession(page);
  try{await dry(page,client,folder);await wet(page,client);await half(page,client,folder);await pinned(page,client,folder);}
  finally{await client.detach();}
}
