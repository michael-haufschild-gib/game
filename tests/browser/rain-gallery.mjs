import assert from "node:assert/strict";
import { enter,freshJourney } from "../../web/play/gestures-fixture.mjs";
import { by } from "../../web/paytube/rehearsal.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { onStage,tracePaint } from "./ink-on-stage.mjs";
import { worldPoint } from "./mobile.mjs";
import { rainGallerySound } from "./rain-gallery-sound.mjs";

async function witness(page,folder){
  await tracePaint(page);
  const g=await enter(14);
  g.move(0,517,256);g.move(1,452,304);g.wait(2);
  g.move(2,g.play.snapshot().shadowX,403);g.wait(2);by(g.play,14,495);
  await mount(page,{...g.play.save(),browsing:true},14,481);
  await onStage(page,"the-caller-and-his-neighbour");
  await frame(page,folder,"the-caller-tries-to-sit-up");
  const chit=g.item(3);
  await page.touchscreen.tap(...await worldPoint(page,g.origin+chit.x,chit.y));
  await page.waitForFunction(()=>{
    const save=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    return save.locations.find(e=>e.scene===14)?.machine[5]>=.99;
  },undefined,{timeout:25000});
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")));
  const back=await freshJourney(saved);
  assert.ok(back.snapshot().complete&&back.snapshot().seatShadowX>.98);
  await mount(page,{...saved,browsing:true},14,480);
  await onStage(page,"the-caller-and-his-neighbour");
  await frame(page,folder,"his-hand-against-the-cold-rain");
}
export async function rainGalleryPortrait(page,folder){
  await witness(page,folder);
  const r=await page.evaluate(async()=>(await import("../tests/browser/rain-gallery-probe.mjs")).surveyedRain());
  assert.deepEqual(r.open,[255,255,255,255,0,0,0]);
  assert.ok(r.travel>8&&r.travel<10&&r.window===255&&r.pier===0,JSON.stringify(r));
  const p=r.people;
  assert.ok(p.head>20&&p.lift>7&&p.palm>8&&p.under>4&&p.release>15&&p.boot===0,JSON.stringify(p));
  assert.ok(p.rain.every(n=>n>0)&&p.masonry===0,JSON.stringify(p));
  for(const w of r.water){
    assert.ok(w.bend>.10,JSON.stringify(w));
    assert.equal(w.separate+w.chairs+w.pier+w.boots,0,JSON.stringify(w));
  }
  console.log("Four arches in cold rain, two people on the bank, two independent water surfaces",r);
  await rainGallerySound(page);
}
