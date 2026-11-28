import assert from "node:assert/strict";
import { enter } from "../../web/app/game/testing/gestures-fixture.mjs";
import { mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

export async function bracedWorkPortrait(page){
  const g=await enter(28),o=28*960;
  g.tap(468,477);
  for(let i=0;i<900 && !(g.play.wasm.actor_get(4)===7 && g.play.trail.x>o+444);i++)g.play.tick(1/60);
  const saved=g.play.save();
  assert.ok(saved.feetY>401);
  await mount(page,{...saved,browsing:true},28,400);
  const tiller=g.item(1),bow=g.item(3);
  await page.touchscreen.tap(...await worldPoint(page,o+tiller.x,tiller.y));
  await page.touchscreen.tap(...await worldPoint(page,o+tiller.x,bow.y-23));
  await page.waitForFunction(()=>{
    const s=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    return s.locations.find(r=>r.scene===28)?.machine[1]<.2;
  },undefined,{timeout:19000});
  const record=await page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")));
  assert.ok(record.posture.support===29 || record.actorWorldX<=o+305 && record.feetY<381,
    "the swimmer must climb out to work the rudder");
  const ink=await page.evaluate(async()=>(await import("../tests/browser/belay-probe.mjs")).measureBelay());
  assert.ok(ink.rungs>6 && ink.coil>5 && ink.hauling>6,"the rail must carry both hands while the iron hangs: "+JSON.stringify(ink));
  console.log("Touch-operated rudder after boarding, actual wrist/fibre readback at the gallery lip",record.posture,ink);
}
