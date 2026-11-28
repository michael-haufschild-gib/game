import assert from "node:assert/strict";
import { enter } from "../../web/app/game/testing/gestures-fixture.mjs";
import { boards } from "../../web/app/circles/07-violence/woodland/walk.mjs";
import { frame,mount,steadyCamera } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
async function tap(page,x,y){
  const p=await worldPoint(page,48*960+x,y),v=page.viewportSize();
  assert.ok(p[0]>0 && p[0]<v.width && p[1]>0 && p[1]<v.height,"the real handhold must be on the phone screen");
  await page.touchscreen.tap(...p);
}
const progress=phase=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"))?.drama.boardEnds?.phase===phase;
async function phase(page,n){
  await page.waitForFunction(progress,n,{timeout:22000});
}
async function seatHeight(page){
  await page.addInitScript(()=>{
    const proto=globalThis.CanvasRenderingContext2D.prototype,draw=proto.drawImage;
    const observation={heights:[]};
    globalThis.boardSeatMeasurements=observation;
    const placed=m=>m.transformPoint({x:0,y:0});
    // The boot, hip and seat cells of Mara's joint sheet, named by their source corner.
    function measure(x,y,m){
      if(x===531 && y===737)observation.boot=placed(m);
      if(x===511 && y===10)observation.hip=placed(m);
      if(x!==10 || y!==36 || !observation.hip || !observation.boot)return;
      const k=Math.hypot(m.a,m.b)/.058;
      if(k>0)observation.heights.push((observation.boot.y-observation.hip.y)/k);
      if(observation.heights.length>100)observation.heights.shift();
    }
    proto.drawImage=function(sheet,...args){
      if(sheet.currentSrc?.endsWith("/mara-joints.webp") && args.length===8)measure(args[0],args[1],this.getTransform());
      return draw.call(this,sheet,...args);
    };
  });
}
export async function boardEndsPortrait(page,folder){
  const g=await enter(48);boards(g);
  await seatHeight(page);
  await mount(page,{...g.play.save(),browsing:true},48,762);
  await steadyCamera(page);
  await frame(page,folder,"the-two-boards-in-their-chosen-cradles");
  for(const [n,x,y] of [[1,708,392],[2,743,392],[3,652,392],[4,743,387]]){
    await tap(page,x,y);await phase(page,n);
  }
  await tap(page,747,389);await phase(page,5);
  await frame(page,folder,"the-girl-takes-both-ends-over-the-gutter");
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")).drama.boardEnds.girl>844.95);
  await tap(page,829,386);await phase(page,6);
  await frame(page,folder,"mara-takes-the-load-on-the-girls-bank");
  await tap(page,880,391);await phase(page,7);
  await page.waitForFunction(()=>globalThis.boardSeatMeasurements.heights.slice(-5).length===5 &&
    globalThis.boardSeatMeasurements.heights.slice(-5).every(y=>y>26 && y<33),undefined,{timeout:15000});
  await frame(page,folder,"mara-sits-on-the-copyists-bare-board");
  assert.match(await page.locator("#line").textContent(),/while they can still tell me/iu);
  return page.evaluate(()=>({hipAboveAnkle:globalThis.boardSeatMeasurements.heights.at(-1),
    physical:JSON.parse(localStorage.getItem("ninth-bell.journey")).drama.boardEnds}));
}
