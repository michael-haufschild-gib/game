import assert from "node:assert/strict";
import { enter,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

const here=17*960;
async function saved(page){return page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")));}
async function arrange(page,save,center){await mount(page,{...save,browsing:true},17,center);}
async function touch(page,x,y){
  const point=await worldPoint(page,here+x,y),box=await page.locator("#projection").boundingBox();
  assert.ok(point[0]>box.x && point[0]<box.x+box.width && point[1]>box.y && point[1]<box.y+box.height,
    "The stage handhold must lie within the portrait "+JSON.stringify({x,y,point}));
  await page.touchscreen.tap(...point);
}
async function placed(page,id,value){
  await page.waitForFunction(([i,v])=>{
    const r=JSON.parse(localStorage.getItem("ninth-bell.journey"))?.locations?.find(p=>p.scene===17);
    const tolerance=i===4?3:i===3?.055:.01;
    return r && Math.abs(r.machine[i]-v)<tolerance;
  },[id,value],{timeout:25000});
}
async function move(page,a,b,id,value){
  await touch(page,...a);await touch(page,...b);await placed(page,id,value);
}
const image=page=>page.evaluate(async()=>(await import("../tests/browser/grease-window-pixels.mjs")).projectedWindow());
async function correctPapers(page){
  await arrange(page,await saved(page),468);
  await move(page,[567,327],[348,300],1,0);
  await arrange(page,await saved(page),477);
  await move(page,[413,308],[567,327],2,2);
  await arrange(page,await saved(page),589);
  await touch(page,628,423);
  await page.waitForFunction(()=>Math.abs(JSON.parse(localStorage.getItem("ninth-bell.journey")).actorWorldX-17*960-628)<4,
    undefined,{timeout:18000});
  await arrange(page,await saved(page),589);
}
export async function greaseWindowPortrait(page,folder){
  const g=await enter(17);g.dock(0,6);g.dock(1,7);
  physicalWalk(g.play,here+634);
  await arrange(page,g.play.save(),594);
  const closed=await image(page);
  const raw=g.item(3);
  await move(page,[raw.x,raw.y],[653,350],3,Math.atan2(41,33));
  const falsePair=await image(page);
  assert.ok(falsePair.left>3 && falsePair.right>7 && falsePair.joined<2,JSON.stringify(falsePair));
  await frame(page,folder,"a-closed-coil-beside-half-a-ladle");
  await correctPapers(page);
  const joined=await image(page);
  assert.ok(closed.left<1 && joined.joined>falsePair.joined+4 && joined.rightCut<1,
    "the real tear and watermark meet under the rear lamp "+JSON.stringify({closed,falsePair,joined}));
  await frame(page,folder,"adas-greasy-palm-crosses-the-torn-seam");
  await move(page,[679,251],[679,327],4,327);
  const raked=await image(page);
  assert.ok(raked.rightCut>7 && raked.leftCut<1,"the side flame picks out the working miller's cut on a single half "+JSON.stringify(raked));
  await frame(page,folder,"the-millers-two-close-cuts-and-one-apart");
  await touch(page,655,374);await placed(page,5,1);
  const line=page.locator("#line");
  await line.filter({hasText:/second meal/iu}).waitFor({timeout:18000});
  assert.match(await line.textContent(),/second meal/iu);
  return {closed,falsePair,joined,raked};
}
