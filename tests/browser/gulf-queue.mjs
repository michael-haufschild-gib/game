import assert from "node:assert/strict";
import { enter,freshJourney,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { shot } from "./shades.mjs";

async function nameRow(){
  const g=await enter(6);
  g.move(5,363,350);g.wait(2);g.move(0,440,373);g.inspect(1);
  g.dock(4,1);g.wait(1);g.dock(2,8);g.wait(2);g.move(0,697,373);g.proof(6);
  physicalWalk(g.play,244);
  assert.ok(g.play.snapshot().lowerRowNamed && g.play.scene===0);
  return g.play;
}
async function waitForHands(page){
  await page.waitForFunction(()=>Boolean(globalThis.gulfWrist),null,{timeout:16000});
  return page.evaluate(()=>globalThis.gulfWrist);
}
function watchQueue(){
  const paint=globalThis.CanvasRenderingContext2D.prototype,ellipse=paint.ellipse;
  paint.ellipse=function(x,y,rx,ry,...args){
    if(rx===1.35 && ry===.76 && this.fillStyle==="#c0a88b")globalThis.gulfWrist={x,y};
    return ellipse.call(this,x,y,rx,ry,...args);
  };
}
export async function gulfQueuePortrait(page,folder){
  await page.addInitScript(watchQueue);
  const start=await freshJourney();start.start();
  for(let i=0;i<205;i++)start.tick(1/60);
  const placed=shot(start),back=await nameRow(),named=shot(back);
  const rows=[{...placed,time:1.15},{...placed,time:15},{...placed,time:15,without:"people"},
    {...named,time:20},{...named,time:25},{...named,time:80},{...named,time:80,without:"people"}];
  const view=await page.evaluate(async values=>(await import("../tests/browser/gulf-queue-probe.mjs")).queuePhoto(values),rows);
  assert.ok(view.parts.every(v=>v>=2) && view.stopped>25 && view.admitted>25 && view.gone===0,JSON.stringify(view));
  assert.ok(view.joins.every(v=>v>175) && view.mask.inside>70 && view.mask.outside===0,JSON.stringify(view));
  await page.emulateMedia({reducedMotion:"reduce"});
  try{
    await mount(page,{...start.save(),browsing:true},0,252);
    const closed=await waitForHands(page);
    await frame(page,folder,"her-heel-down-on-the-arcade");
    await mount(page,{...back.save(),browsing:true},0,252);
    const released=await waitForHands(page);
    assert.ok(released.x-closed.x>28,"The quiet return must show them carrying the load beyond the closed mark");
  }finally{await page.emulateMedia({reducedMotion:"no-preference"});}
  await mount(page,{...back.save(),browsing:true},0,252);
  const begin=await waitForHands(page);
  await page.waitForFunction(x=>globalThis.gulfWrist?.x>x+7,begin.x,{timeout:12000});
  await frame(page,folder,"the-turn-after-the-row-is-admitted");
  console.log("Both hands, directed profiles, supporting heels and the cleared road",JSON.stringify(view));
}
