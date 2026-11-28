import assert from "node:assert/strict";
import { frame,mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
import { enter,freshJourney } from "../../web/play/gestures-fixture.mjs";
import { by } from "../../web/paytube/rehearsal.mjs";
import { beforePour } from "../../web/hungry/fixture.mjs";
const read=()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
async function followNative(page){
  await page.addInitScript(()=>{
    let engine;
    for(const method of ["instantiate","instantiateStreaming"]){
      const open=WebAssembly[method];
      if(!open)continue;
      WebAssembly[method]=async function(...args){
        const result=await open.apply(this,args),instance=result.instance??result;
        if(instance.exports?.actor_get)engine=instance.exports;
        return result;
      };
    }
    globalThis.lowerWorkingState=()=>engine?{complete:engine.meter(3),departure:engine.meter(8),
      bodyX:engine.actor_get(0),feet:engine.actor_get(1),chitX:engine.prop(3,1)}:{};
  });
}
const photo=(page,shot)=>page.evaluate(async name=>{
  const {hatchFrame}=await import("../tests/browser/lower-hatch-probe.mjs");
  return hatchFrame(name);
},shot);
function held(r){
  assert.ok(r.photo>90 && r.bowl>.55 && r.grip[0]!==null && r.grip[0]<1.25 && r.fingers[0]>1,
    "The working hand must enter the original clay ear while the player can see the bowl. "+JSON.stringify(r));
}
function under(r){
  held(r);
  assert.ok(r.face>.56 && r.hair>6 && r.covered<=2 && r.gap>3,
    "The boy's eye must clear the working gutter and his bowl must clear Mara's cap. "+JSON.stringify(r));
}
async function tap(page,scene,prop){
  const [x,y]=await worldPoint(page,scene*960+prop.x,prop.y),v=page.viewportSize();
  assert.ok(x>0&&x<v.width&&y>0&&y<v.height,"The bowl or chit must be reachable on the phone");
  await page.touchscreen.tap(x,y);
}
async function through(page,scene,id){
  await page.waitForFunction(([s,i])=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"))
    .locations.find(e=>e.scene===s)?.machine[i]>.3,[scene,id],{timeout:18000});
  return freshJourney(await page.evaluate(read));
}
async function rain(page,folder){
  const g=await enter(14);
  await mount(page,{...g.play.save(),browsing:true},14,480);
  const blind=await photo(page,"closed");
  g.move(0,517,256);g.move(1,452,304);g.wait(2);
  assert.equal(g.play.snapshot().water,0);
  await mount(page,{...g.play.save(),browsing:true},14,480);
  const open=await photo(page,"mounted");held(open);
  assert.ok(open.face>.56 && blind.face<open.face*.55,
    "Separating the feast must expose the child's eye above the real mounted gutter. "+JSON.stringify({blind,open}));
  await frame(page,folder,"the-empty-bowl-behind-the-painted-supper");
  g.move(2,g.play.snapshot().shadowX,403);g.wait(2);
  by(g.play,14,495);
  await mount(page,{...g.play.save(),browsing:true},14,510);
  const below=await photo(page,"below");under(below);
  assert.ok(below.shared>3,"Mara's cap must pass under the actual horizontal span of his bowl. "+JSON.stringify(below));
  await page.evaluate(async()=>{
    const {hatchFrame}=await import("../tests/browser/lower-hatch-probe.mjs");
    globalThis.claimingHatch=hatchFrame("contact").catch(error=>({error:error.message}));
  });
  await tap(page,14,g.item(3));
  const work=await page.evaluate(()=>globalThis.claimingHatch);
  assert.ok(!work.error,work.error);under(work);
  assert.ok(work.body.complete===1 && Math.abs(work.body.bodyX-14*960-work.body.chitX)<74,
    "The phone reading must be taken at Mara's real contact with the floating chit. "+JSON.stringify(work));
  const moving=await through(page,14,5),s=moving.snapshot();
  assert.ok(s.water>.66&&s.seatShadowX>.3&&moving.wasm.hungry_read(10)===0);
  const gone=await photo(page,"gone");
  assert.ok(gone.body.departure===1 && gone.photo===0 && gone.face===0 && gone.hair>6,
    "The child must carry his own dish completely off while Mara remains at the rig. "+JSON.stringify(gone));
  await frame(page,folder,"he-takes-away-a-flake-of-paint");
  console.log("Rain hatch in the projected company", {blind,open,below,work,gone});
}
async function service(page,folder){
  const g=await beforePour(0);g.dock(2,8);g.wait(10);by(g.play,16,676);
  assert.equal(g.play.wasm.hungry_read(11),32);
  await mount(page,{...g.play.save(),browsing:true},16,713);
  const waiting=await photo(page,"service");held(waiting);
  assert.ok(waiting.face>.56 && waiting.grip[1]!==null && waiting.grip[1]<1.25 && waiting.fingers[1]>1,
    "Both of his thumbs must meet the unequal clay ears on the full service bowl. "+JSON.stringify(waiting));
  await frame(page,folder,"the-boy-steadies-his-own-two-eared-bowl");
  await tap(page,16,g.item(4));
  const carried=await through(page,16,9);
  assert.ok(carried.snapshot().props[4].x>708);
  const at=by(carried,16,746);at.wait(5);
  await mount(page,{...carried.save(),browsing:true},16,740);
  const restored=await freshJourney(await page.evaluate(read));
  assert.equal(restored.wasm.hungry_read(11),32);
  assert.equal(restored.snapshot().props[4].x,773);
  const seated=await photo(page,"seated");held(seated);
  assert.ok(seated.grip[1]!==null && seated.grip[1]>5 && seated.face>.56 && seated.fingers[1]>1,
    "The patched ear remains while the boy takes his other hand away to leave the spoon. "+JSON.stringify(seated));
  await frame(page,folder,"the-spare-spoon-points-at-the-next-place");
  console.log("Two hands, then the spare spoon", {waiting,seated});
}
export async function lowerHatchPortrait(page,folder){
  await followNative(page);
  await rain(page,folder);await service(page,folder);
}
