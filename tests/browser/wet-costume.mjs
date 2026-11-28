import assert from "node:assert/strict";
import { enter,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { onLanding } from "../../web/app/cast/costume/wet-costume/shore-fixture.mjs";
import { frame,mount,steadyCamera } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

async function touch(page,x,y){
  await steadyCamera(page);
  const xy=await worldPoint(page,55*960+x,y);
  assert.ok(xy[0]>0 && xy[0]<390);
  await page.touchscreen.tap(...xy);
}
function record(){return JSON.parse(localStorage.getItem("ninth-bell.journey"));}
async function wetQuay(page,folder){
  const g=await onLanding(),start=g.play.save();
  assert.ok(!start.wetCostumes?.mara);
  await mount(page,{...start,browsing:true},55,176);
  await touch(page,90,467);
  await page.waitForFunction(()=>{
    const s=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    return s.feetY>460 && s.wetCostumes?.mara?.some(n=>n>170);
  },undefined,{timeout:18000});
  await touch(page,60,423);
  await page.getByText(/Come round the back of the office first/u).waitFor({timeout:14000});
  await page.waitForFunction(()=>{
    const s=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    const berth=s.actorWorldX-55*960;
    return s.posture.support===56 && berth>=96 && berth<=166 && Math.abs(s.feetY-423)<1 && s.wetCostumes?.mara?.some(n=>n>68);
  },undefined,{timeout:13000}).catch(async error=>{
    const s=await page.evaluate(record),line=await page.locator("#line").textContent();
    throw new Error("Last position on the quay "+JSON.stringify({x:s.actorWorldX-55*960,y:s.feetY,
      facing:s.posture?.facing,wet:Math.max(0,...s.wetCostumes?.mara??[]),line}),{cause:error});
  });
  const wet=await page.evaluate(record);
  await mount(page,{...wet,browsing:true},55,126);
  await frame(page,folder,"the-river-in-the-fold-of-her-coat");
  return wet;
}
async function otherBank(){
  const g=await enter(29);
  g.wait(2.5);physicalWalk(g.play,g.origin+401);g.wait(1);
  assert.ok(g.play.wasm.guide_get(4)<3 && g.play.save().wetCostumes?.silvio);
  return g.play.save();
}
export async function wetCostumePortrait(page,folder){
  const records={mara:await wetQuay(page,folder),silvio:await otherBank()};
  const changes=await page.evaluate(async r=>(await import("../tests/browser/wet-costume-probe.mjs")).readDye(r),records);
  for(const c of changes){
    assert.ok(c.coat>45 && c.boots>7 && c.alphaError<=1,JSON.stringify(c));
    assert.ok(c.face<2 && c.wall===0 && c.coveredWall===0,JSON.stringify(c));
    if(c.role==="mara")assert.ok(c.water>40,JSON.stringify(c));
    assert.ok(c.wrist.cuff>190 && c.wrist.fingers===0 && c.wrist.silhouette<=1,JSON.stringify(c.wrist));
  }
  console.log("Separate coats and boots on the first dry bank, in both projectors.",changes);
}
