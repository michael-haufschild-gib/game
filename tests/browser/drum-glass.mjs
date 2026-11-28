import assert from "node:assert/strict";
import { enter } from "../../web/app/game/testing/gestures-fixture.mjs";
import { mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

const base=13*960;
async function tap(page,x,y){
  const at=await worldPoint(page,base+x,y),view=page.viewportSize();
  assert.ok(at[0]>0 && at[0]<view.width && at[1]>0 && at[1]<view.height,JSON.stringify(at));
  await page.touchscreen.tap(...at);
}
function sheet(r){
  const {props,scene,origin,actorX,actorWorldX,floorY,facing,action,terrain,progress,hammerMarks,hammerInk}=r;
  const {promptwalk,feederDepth,seatShadowX,companion}=r;
  const {mode,walked,vx,vy}=r.locomotion;
  const other=companion&&{x:companion.x,y:companion.feetY,facing:companion.facing,walked:companion.walked};
  return {props,scene,origin,actorX,actorWorldX,floorY,facing,action,terrain,progress,hammerMarks,hammerInk,
    promptwalk,feederDepth,seatShadowX,other,locomotion:{mode,walked,vx,vy},dt:1/60,time:0,reducedMotion:true};
}
function working(g){
  const frames=[];
  g.grip(2);g.tap(677,348);
  for(let i=0;i<900;i++){
    g.play.tick(1/60);
    const r=g.play.snapshot();
    if(!r.action)break;
    if(r.action.phase==="operate" && r.action.contacted && i%3===0)frames.push(sheet(r));
  }
  return frames;
}
export async function drumGlassPortrait(page){
  const g=await enter(13);
  await mount(page,{...g.play.save(),browsing:true},13,410);
  await tap(page,305,394);await tap(page,441,339);
  await page.getByText(/felt has closed the low mouth/u).first().waitFor({timeout:16000});
  await tap(page,441,339);await tap(page,464,246);
  await page.getByText(/felt has caught on the high mouth/u).first().waitFor({timeout:16000});
  g.move(1,552,306);g.dock(3,9);g.move(2,603,348);
  await mount(page,{...g.play.save(),browsing:true},13,631);
  await tap(page,g.item(2).x,348);await tap(page,656,348);
  await page.getByText(/Both hammer dents meet under the reader/u).first().waitFor({timeout:16000});
  const views=working(g);assert.ok(views.length>3,"Mara must carry the actual rail through several positions");
  const marks=await page.evaluate(async frames=>(await import("../tests/browser/drum-glass-probe.mjs")).sightlines(frames),views);
  assert.ok(marks.lowerTravel>4 && marks.upperTravel<.05 && marks.handError<2.8,JSON.stringify(marks));
  assert.ok(marks.clear===marks.samples && marks.painted>9 && marks.occluded>0,JSON.stringify(marks));
  console.log("Two fitted mouths, signed contact at the bed of the drum and both tears visible above the workers",marks);
}
