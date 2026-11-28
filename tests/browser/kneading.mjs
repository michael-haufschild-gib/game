import assert from "node:assert/strict";
import { enter,freshJourney,move } from "../../web/app/game/testing/gestures-fixture.mjs";
import { atBench } from "../../web/app/arcs/supper/rehearsal.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { lift,listenAtBoard,moveFinger,saved,until } from "./kneading-touch.mjs";

const spoken=(page,words)=>page.waitForFunction(text=>globalThis.document.querySelector("#line").textContent.includes(text),words);

async function checkPhotographs(page){
  const measures=await page.evaluate(async()=>{
    const {loadKneading}=await import("./app/arcs/supper/kneading-stock.js");
    const pieces=await loadKneading();
    return pieces.map(im=>im?[im.naturalWidth,im.naturalHeight]:null);
  });
  assert.ok(measures.length===6 && measures.every(p=>p?.[0]>=115&&p[1]>=35),
    "The intact pin, board, crust, two separate work shapes and blue parcel must all reach the projection");
}
async function trace(page,client,folder){
  await moveFinger(page,client,"touchStart",158);
  await until(page,()=>globalThis.kneadingAt()?.held,null,"The outer wooden handle was not grasped");
  await spoken(page,"crease under Mara");
  await frame(page,folder,"breadline-held-pin-in-the-crust");
  await moveFinger(page,client,"touchMove",200);
  const thumb=await until(page,()=>globalThis.kneadingAt().x>198,null,"The shorter working span should leave a thumb fold");
  assert.equal(thumb.shape,1);
  await frame(page,folder,"breadline-fat-fold-on-the-board");
  await moveFinger(page,client,"touchMove",240);
  const long=await until(page,()=>globalThis.kneadingAt().x>238,null,"The long fold must reach the far side");
  await frame(page,folder,"breadline-curled-ear-under-the-pin");
  await moveFinger(page,client,"touchMove",161);
  const returned=await until(page,()=>globalThis.kneadingAt().x<163,null,"The same finger must be able to bring the pin home");
  assert.ok(returned.left<.01 && returned.right>.91 && returned.shape===2 && returned.commit===0);
  await lift(client);
  const packed=await until(page,()=>globalThis.kneadingAt().result===5,null,"The apron must take the long fold");
  await spoken(page,"curved print");
  await frame(page,folder,"breadline-curved-print-one-bundle");
  return {thumb,long,returned,packed};
}
export async function kneadingPortrait(page,folder){
  const {play}=await enter(15),g=atBench(play,15,170);
  move(g,1200,107,348);
  await listenAtBoard(page);
  await mount(page,{...play.save(),browsing:true},15,201);
  await checkPhotographs(page);
  const client=await page.context().newCDPSession(page);
  let stages;
  try{stages=await trace(page,client,folder);}
  finally{await client.detach();}
  const save=await saved(page),cold=await freshJourney(save);
  assert.equal(cold.supper.parcel(),true);
  await mount(page,{...save,browsing:true},15,201);
  const s=await until(page,()=>globalThis.kneadingAt()?.commit===2,null,"The curved print must survive re-entry");
  assert.ok(!s.held && s.x<163 && s.width>.91);
  await checkPhotographs(page);
  const visible=await page.evaluate(async v=>(await import("../tests/browser/kneading-probe.mjs")).readKneading(v),stages);
  assert.ok(visible.bearing>2 && visible.farBearing>2,"The wood must bear on worked bread "+JSON.stringify(visible));
  assert.ok(visible.shapes>90 && visible.returnTransfer>90 && visible.flourImprint>90 && visible.extraFood===0,
    "Both folds, the empty board and its impression must be distinguishable "+JSON.stringify(visible));
  await frame(page,folder,"breadline-return-to-the-empty-flour-print");
  console.log("Breadline dough and returning pin",visible);
}
