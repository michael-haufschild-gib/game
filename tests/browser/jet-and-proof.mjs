import assert from "node:assert/strict";
import { enter,freshJourney,Gestures } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

function frozen(play){
  const r=play.snapshot(375),{scene,props,shadowX,targetX,gate,water,flow,complete,feederDepth,seatShadowX}=r;
  const basins=r.basins?.map(t=>({...t,height:t.height&&Array.from(t.height)}));
  return {scene,props,shadowX,targetX,gate,water,flow,complete,feederDepth,seatShadowX,basins,heldId:-1,focusId:-1};
}
async function click(page,scene,x,y){
  const at=await worldPoint(page,scene*960+x,y),bounds=page.viewportSize();
  assert.ok(at[0]>0&&at[0]<bounds.width&&at[1]>0&&at[1]<bounds.height,JSON.stringify({scene,x,y,at}));
  await page.touchscreen.tap(...at);
}
async function observe(page,scene,field,value){
  await page.waitForFunction(([id,k,v])=>{
    const s=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    const row=s?.locations.find(l=>l.scene===id);
    return row&&Math.abs(row.machine[k]-v)<.018;
  },[scene,field,value],{timeout:18000});
  return page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")));
}
async function prints(page,folder){
  const g=await enter(53);
  g.move(1,483,342);g.dock(2,9);g.dock(0,6);g.move(3,549,344);
  const before=frozen(g.play);
  await mount(page,{...g.play.save(),browsing:true},53,600);
  await click(page,53,549,344);await click(page,53,549,358.7);
  const saved=await observe(page,53,3,(358.7-344)/47);
  await frame(page,folder,"proof-taking-light");
  const reached=await freshJourney(saved),on=frozen(reached);assert.ok(on.props[4].interactive);
  g.move(3,549,391);const low=frozen(g.play);
  new Gestures(reached,53).move(1,375,342);
  return [before,on,low,frozen(reached)];
}
async function cradles(page,folder){
  const g=await enter(59);g.move(2,633,292);
  await mount(page,{...g.play.save(),browsing:true},59,667);
  await click(page,59,701,381);await click(page,59,701,324);
  const saved=await observe(page,59,3,1);
  const fromPhone=await freshJourney(saved);
  for(let i=0;i<100;i++)fromPhone.tick(1/60);
  const caught=frozen(fromPhone);
  assert.ok(caught.props[8].y<380 && caught.props[7].y>403 && caught.basins[1].depth>20);
  await frame(page,folder,"meltwater-over-the-right-cradle");
  g.move(2,514,292);g.move(3,701,324);g.wait(.4);
  return {caught,miss:frozen(g.play)};
}
function checkProof(prints){
  for(const s of Object.values(prints)){
    assert.ok(s.illuminated>35 && s.bothMiss===0 && s.shutterOnly>70,JSON.stringify(s));
    assert.ok(s.upperFixed===0 && s.lowerFixed===0 && s.wall===0,JSON.stringify(s));
  }
}
export async function jetAndProof(page){
  const folder=process.env.NINTH_BELL_EVIDENCE;
  const proof=await prints(page,folder),water=await cradles(page,folder);
  console.log("Optical positions",proof.map(s=>[s.shadowX,s.targetX,s.props[2].x,s.props[2].y,s.props[4].interactive]));
  const r=await page.evaluate(async sample=>(await import("../tests/browser/jet-and-proof-probe.mjs")).jetAndProofPixels(sample),{proof,...water});
  console.log("Hydraulic and optical readback",JSON.stringify(r));
  checkProof(r.prints);
  for(const s of Object.values(r.water)){
    assert.ok(s.falling>45 && s.submerged===0 && s.gap>25 && s.other===0 && s.sky===0,JSON.stringify(s));
  }
  assert.ok(r.flight.inAir>2 && r.flight.lastDrops>0 && r.flight.after===0 && r.flight.only,JSON.stringify(r.flight));
}
