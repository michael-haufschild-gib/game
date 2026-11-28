import assert from "node:assert/strict";
import { enter,freshJourney,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";

export function shot(j,extras={}){
  const s=j.snapshot(375),room=s.locations.find(r=>r.scene===s.scene);
  const {scene,origin,props,progress,complete,shadowX,targetX,feederDepth,seatShadowX,
    flow,gate,lowerRowNamed,terrain,water,actorX,wardrobe,roller}=room;
  return {scene,origin,props,progress,complete,shadowX,targetX,feederDepth,seatShadowX,
    flow,gate,lowerRowNamed,terrain,water,actorX,wardrobe,roller,houseCall:s.houseCall,time:0,...extras};
}
async function opening(page,folder){
  const j=await freshJourney(),start=shot(j);
  j.start();
  for(let i=0;i<94;i++)j.tick(1/60);
  const heard=shot(j,{time:94/60}),returned={...heard,houseCall:undefined,lowerRowNamed:true};
  const result=await page.evaluate(async shots=>(await import("../tests/browser/shades-probe.mjs")).firstGallery(shots),
    [start,{...start,without:"people"},heard,returned,{...start,without:"recess"}]);
  assert.ok(result.company>800 && result.coat>35 && result.seat>90,JSON.stringify(result));
  assert.ok(result.procession>19 && result.aperture>6000 && result.outside===0,JSON.stringify(result));
  console.log("Gallery, bell, waiting coat and opening on Limbo",result);
  physicalWalk(j,349);
  await mount(page,{...j.save(),browsing:true},0,395);
  await frame(page,folder,"sighs-behind-the-arcade");
  physicalWalk(j,568);
  await mount(page,{...j.save(),browsing:true},0,586);
  await frame(page,folder,"a-coat-on-a-gallery-chair");
}
async function gale(page,folder){
  const g=await enter(7),loose=shot(g.play);
  g.move(0,498,247);
  const wind=shot(g.play,{dt:1/30,advance:85});
  physicalWalk(g.play,g.origin+406);
  await mount(page,{...g.play.save(),browsing:true},7,458);
  await frame(page,folder,"storm-before-the-cuff");
  g.inspect(1);g.wait(4);g.proof(2);
  const joined=shot(g.play,{dt:1/30,advance:145});
  const result=await page.evaluate(async shots=>(await import("../tests/browser/shades-probe.mjs")).secondGallery(shots),
    [loose,wind,joined,{...joined,dt:0,advance:1,without:"people"}]);
  assert.ok(result.flight>190 && result.catch>100 && result.couple>200 && result.curtain===0,JSON.stringify(result));
  console.log("Bent sleeves in the second circle's working wind",result);
  await mount(page,{...g.play.save(),browsing:true},7,458);
  await frame(page,folder,"knotted-cuffs-in-the-wind");
}
async function elbow(page,folder){
  const g=await enter(9),leak=shot(g.play,{time:.28});
  g.dock(0,4);g.move(1,632,351);g.dock(2,3);g.wait(.32);
  const stopped=shot(g.play,{time:.28});
  g.proof(3);
  const read=shot(g.play,{time:.28});
  const result=await page.evaluate(async shots=>(await import("../tests/browser/shades-probe.mjs")).whisperGallery(shots),
    [leak,stopped,read,{...leak,without:"people"}]);
  assert.ok(result.ear>32 && result.paper>25 && result.crouched>20,JSON.stringify(result));
  assert.ok(result.box>420 && result.empty===0,JSON.stringify(result));
  console.log("The ear, letter and unanswered box on the actual speaking circuit",result);
  await mount(page,{...g.play.save(),browsing:true},9,688);
  await frame(page,folder,"letter-beneath-the-speaking-box");
}
export async function shadesPortrait(page,folder){await opening(page,folder);await gale(page,folder);await elbow(page,folder);}
