import assert from "node:assert/strict";
import { enter,freshJourney,move,by as walk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { bothMarks,wet } from "../../web/app/circles/08-fraud/backcourt/rehearsal.mjs";
import { frame,mount,steadyCamera } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
import { visibleCounterproof } from "./counterproof-photometry.mjs";
const record=()=>JSON.parse(localStorage.getItem("ninth-bell.journey"));
const tap=async(page,k,x,y)=>page.touchscreen.tap(...await worldPoint(page,k*960+x,y));
async function fields(page,index,n){
  await page.waitForFunction(([i,v])=>JSON.parse(localStorage.getItem("ninth-bell.journey")).backcourt.fields[i]===v,[index,n],{timeout:18000});
}
async function pickup(page,site,x,y,word){
  await steadyCamera(page);await tap(page,site,x,y);
  await page.getByText(word+" in hand.",{exact:true}).waitFor({timeout:17000});
}
async function witness(page,folder,p){
  walk(p,52,900);await mount(page,{...p.save(),browsing:true},52,925);
  await pickup(page,52,854,346,"Ottavia's joiner's square");
  await steadyCamera(page);await tap(page,52,943,292);
  await fields(page,0,2);
  const actual=await freshJourney(await page.evaluate(record));
  assert.equal(actual.wasm.court_get(1),2);
  await frame(page,folder,"other-thumb-on-the-square");
}
async function monitorInk(page){
  await page.addInitScript(()=>{
    const c=globalThis.CanvasRenderingContext2D.prototype,draw=c.drawImage,readings=new WeakMap();
    c.drawImage=function(image,...args){
      if(image.width===32 && image.height===12 && image.getContext){
        if(!readings.has(image)){
          const bytes=image.getContext("2d").getImageData(0,0,32,12).data;
          readings.set(image,[24,12,10,18].map(x=>bytes[4*(32*5+x)+3]));
        }
        globalThis.dryingInk=readings.get(image);
      }
      return draw.apply(this,[image,...args]);
    };
  });
}
async function destination(page,folder,proof,which) {
  await mount(page,{...proof,browsing:true},53,235);
  await pickup(page,53,225,322,"Counterproof and its margin");
  await steadyCamera(page);
  const spot=which===1?[289,336]:[191,330];
  await tap(page,53,...spot);await fields(page,9,which);
  await steadyCamera(page);
  await tap(page,53,...(which===1?[303,358]:[182,349]));await fields(page,6,which);
  await frame(page,folder,which===1?"the-whole-sheet-at-the-window":"a-margin-for-leone");
}
export async function backCourtPortrait(page,folder) {
  await monitorInk(page);
  const old=(await enter(53)).play.save();old.backcourt.prior=false;
  const p=await freshJourney(old);await witness(page,folder,p);
  const g=bothMarks(p);wet(g);move(g,2406,195,376.72);walk(p,53,222);
  await mount(page,{...p.save(),browsing:true},53,242);
  await pickup(page,53,228,367,"Roller's draw strap");await steadyCamera(page);
  await tap(page,53,279,367);await fields(page,5,3);
  const values=await page.evaluate(()=>globalThis.dryingInk);
  assert.ok(values?.[0]>150 && values[1]>150 && values[2]>94 && values[3]===0,"The presented counterproof must carry two corners and a separate thumb");
  const painted=await visibleCounterproof(page);
  await frame(page,folder,"the-reversed-working-marks");
  const proof=await page.evaluate(record);
  await destination(page,folder,proof,1);await destination(page,folder,proof,2);
  console.log("Reversed ink at both corners, the thumb and the unmarked gap",{values,painted});
}
