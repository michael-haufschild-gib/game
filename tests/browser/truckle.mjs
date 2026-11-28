import assert from "node:assert/strict";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
import { castWard } from "../../web/app/circles/07-violence/truckle/people.js";
import { rail } from "../../web/app/circles/07-violence/truckle/pieces.js";
import { freshJourney,by } from "../../web/app/game/testing/gestures-fixture.mjs";
import { atShelter,drawLine,reachHatch } from "../../web/app/circles/07-violence/truckle/rehearsal.mjs";
const save=page=>page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")));
async function touch(page,scene,p){
  const [x,y]=await worldPoint(page,scene*960+p.x,p.y),v=page.viewportSize();
  assert.ok(x>0&&x<v.width&&y>0&&y<v.height,"Both the working hand and footing must be reachable in portrait");
  await page.touchscreen.tap(x,y);
}
async function waitField(page,index,n){
  await page.waitForFunction(([i,target])=>JSON.parse(localStorage.getItem("ninth-bell.journey")).truckle?.fields[i]===target,
    [index,n],{timeout:16000});
}
const prop=(play,k)=>play.snapshot().props.find(p=>p.kind===k&&p.visible);
async function keepBothBodies(page,site){
  const seen=await page.evaluate(async()=>(await import("../tests/browser/truckle-silhouettes-probe.mjs")).survivingWard());
  const minimum=site==="pocket"?{"rocco-head":67,"rocco-coat":47,splint:48,"agnese-head":65}:{"rocco-head":55,"agnese-head":50};
  for(const [paper,threshold] of Object.entries(minimum)){
    assert.ok(seen[paper]>=threshold,site+" conceals "+paper+" behind the assembled cast: "+JSON.stringify(seen));
  }
  console.log("Visible percentage of each dressed paper at the "+site,seen);
}
async function halfLanding(page){
  const p=await freshJourney(await save(page)),s=p.truckle.snapshot(45),{rocco,agnese}=castWard(s);
  const boots=p.trail.x-46*960;
  assert.ok(rocco.x<s.x && boots>s.x && agnese.x>boots,"The three people occupy successively lower supported sides");
  assert.equal(rocco.stiff[1],s.floor(rocco.stiff[0]));
  assert.equal(rocco.good[1],s.floor(rocco.good[0]));
  assert.ok(rocco.stiff[1]+6<rocco.good[1]&&rocco.good[1]<rocco.cane[1],"His splint bears the high floor; the shoe and cane meet successively lower boards");
  assert.ok(Math.abs(rail(s,rocco.near[0])-rocco.near[1])<=1,"Rocco's fingers bear on the real inclined rail");
  assert.match(await page.locator("#line").textContent(),/good foot is down/u);
}
async function downhill(page,folder,active){
  const p=await freshJourney(active);by(p,45,883).wait(.25);
  const post=prop(p,4001);
  await mount(page,{...p.save(),browsing:true},45,909);
  await touch(page,45,post);await touch(page,45,{x:934,y:post.y});
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")).truckle?.fields[5]<.7,
    undefined,{timeout:14000});
  await frame(page,folder,"the-tether-catches-roccos-bed");
  assert.match(await page.locator("#line").textContent(),/Agnese has the line/u);
  const fall=await freshJourney(await save(page));by(fall,45,881).wait(4.3);
  const socket=prop(fall,4001);
  await mount(page,{...fall.save(),browsing:true},45,907);
  await touch(page,45,socket);await touch(page,45,{x:914,y:socket.y});
  await waitField(page,4,1);await frame(page,folder,"rocco-plants-his-cane-on-the-half-landing");
  await halfLanding(page);await keepBothBodies(page,"pocket");
}
async function arrange(page,folder,fork,route){
  const p=await freshJourney(fork);
  if(route===2)drawLine(p,true);
  const scene=route===1?45:46,mark=route===1?922:50;
  by(p,scene,mark).wait(.4);
  await mount(page,{...p.save(),browsing:true},scene,mark);
  await touch(page,scene,prop(p,4005));await touch(page,scene,prop(p,4006));
  await waitField(page,8,route);
  const rested=await freshJourney(await save(page));by(rested,45,940).wait(5.2);
  await mount(page,{...rested.save(),browsing:true},45,945);
  await touch(page,45,prop(rested,4007));await waitField(page,11,1);
  await page.evaluate(async()=>(await import("../tests/browser/truckle-silhouettes-probe.mjs")).atThePour());
  await frame(page,folder,route===1?"agnese-wakes-at-the-shared-hatch":"rocco-answers-from-the-high-bed");
  await keepBothBodies(page,route===1?"shared":"quiet");
}
export async function trucklePortrait(page,folder){
  const p=await atShelter(),started=p.save();
  await downhill(page,folder,started);reachHatch(p);
  const fork=p.save();
  await arrange(page,folder,fork,1);await arrange(page,folder,fork,2);
}
