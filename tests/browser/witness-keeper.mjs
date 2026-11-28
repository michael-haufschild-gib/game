import assert from "node:assert/strict";
import { setLantern,origin } from "../../web/app/circles/05-wrath/witness-lantern/rehearsal.mjs";
import { freshJourney,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

// Measure the real print on the foreground canvas, including its fold,
// camera translation and device density. The sampled point is the place
// where Ada lays her thumb on the last red turn in the painted blue cuff.
function watchCuff(){
  const proto=globalThis.CanvasRenderingContext2D.prototype,draw=proto.drawImage;
  proto.drawImage=function(image,...args){
    const result=draw.call(this,image,...args);
    if(image.currentSrc?.endsWith("/witness-lantern/art/clasp.webp") && this.canvas.width>=960){
      const m=this.getTransform(),d=this.canvas.height/540;
      globalThis.depositionThumb={x:(m.a*24+m.c*12+m.e)/d,y:(m.b*24+m.d*12+m.f)/d};
    }
    return result;
  };
}
function stored(){return JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));}
async function open(page,record,center){
  await mount(page,{...record,browsing:true},34,center);
  await page.waitForFunction(()=>globalThis.depositionThumb && globalThis.paintedCamera);
}
async function fingertip(page){
  return page.evaluate(()=>{
    const p=globalThis.depositionThumb,c=globalThis.paintedCamera;
    return {x:c.x+c.width/2-480+p.x,y:p.y};
  });
}
async function touch(page,x,y){
  const at=await worldPoint(page,x,y),b=await page.locator("#projection").boundingBox();
  assert.ok(at[0]>b.x && at[0]<b.x+b.width && at[1]>b.y && at[1]<b.y+b.height,
    "The named hand must be on the actual phone screen "+JSON.stringify({at,b}));
  await page.touchscreen.tap(...at);
}
async function choices(page,n){
  await page.waitForFunction(count=>JSON.parse(localStorage.getItem("ninth-bell.journey"))
    .drama.scenes.some(s=>s.scene===34 && s.choices.length===count),n,{timeout:25000});
}
async function comparePreview(page){
  const saved=await page.evaluate(stored),walk=await freshJourney(saved);
  const thumb=await fingertip(page),s=walk.snapshot(),near=s.drama.witnessPrint.near;
  assert.ok(Math.hypot(s.origin+near.x-thumb.x,near.y-thumb.y)<3,
    "The photographed red turn must sit under the actual thumb "+JSON.stringify({near,thumb}));
  return {saved,thumb,s};
}
async function songAndReturn(page,folder,record){
  await open(page,record,640);
  const j=await freshJourney(record),spoon=j.snapshot().drama.marks.find(m=>m.role==="neri");
  await touch(page,origin+spoon.x,spoon.y);await choices(page,2);
  const chorus=await page.evaluate(stored);
  await open(page,chorus,837);
  const answer=await comparePreview(page);
  await touch(page,answer.thumb.x,answer.thumb.y);await choices(page,3);
  const quay=await page.evaluate(stored);
  await open(page,quay,837);
  const {s,thumb}=await comparePreview(page);
  assert.ok(s.drama.players.find(p=>p.role==="ada").feetY===403 && thumb.x-origin>825);
  assert.equal(s.deposition[0],3);
  await frame(page,folder,"the-blue-sleeve-stays-in-adas-two-hands");
  return thumb;
}
export async function witnessKeeperPortrait(page,folder){
  const {g}=await setLantern();physicalWalk(g.play,origin+576);
  await page.addInitScript(watchCuff);
  await open(page,g.play.save(),645);
  await touch(page,origin+649,365);
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")).deposition[0]===3,
    undefined,{timeout:25000});
  await open(page,await page.evaluate(stored),680);
  const desk=await comparePreview(page);
  await frame(page,folder,"ada-receives-the-rubbing-at-the-clip");
  await touch(page,desk.thumb.x,desk.thumb.y);await choices(page,1);
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")).jettyvoices.quayX===851,
    undefined,{timeout:22000});
  const carried=await page.evaluate(stored);await open(page,carried,837);
  const quay=await comparePreview(page);
  assert.ok(quay.thumb.x-desk.thumb.x>145 && desk.thumb.y-quay.thumb.y>10);
  await touch(page,quay.thumb.x,quay.thumb.y);
  await page.waitForFunction(()=>globalThis.document.querySelector("#line").textContent.includes("four fingers"));
  const look=await page.evaluate(stored);
  assert.equal(look.drama.scenes.find(s=>s.scene===34).choices.length,1);
  console.log("Ada's thumb at the clip and on the quay",desk.thumb,await songAndReturn(page,folder,look));
}
