import assert from "node:assert/strict";
import { chapelJourney,origin,returnToReader } from "./chapel-rehearsal.mjs";
import { frame,mount,steadyCamera } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
import { handhold } from "../../web/app/game/input/handholds.js";
import { freshJourney } from "../../web/app/game/testing/gestures-fixture.mjs";

const saved=()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
function withField([index,lo,hi]){
  const book=JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey"));
  const value=book?.locations?.find(l=>l.scene===36)?.machine[index];
  return value>=lo && value<=hi;
}
async function touch(page,x,y){
  const at=await worldPoint(page,origin+x,y),size=page.viewportSize();
  assert.ok(at[0]>=1&&at[0]<=size.width-1&&at[1]>=1&&at[1]<=size.height-1,
    "The painted fitting must lie inside the phone aperture "+JSON.stringify({x,y,at}));
  await page.touchscreen.tap(...at);
}
async function present(page,save,center,renderer){
  await mount(page,{...save,browsing:true},36,center,renderer);
  await steadyCamera(page);
  await page.waitForFunction(()=>performance.getEntriesByType("resource").some(r=>r.name.endsWith("/chapel-stock/art/book.webp")));
  await page.evaluate(async()=>{
    const {loadCut}=await import("./app/circles/06-heresy/chapel-stock/stock.js");
    await Promise.all([loadCut("book"),loadCut("hood"),loadCut("card")]);
  });
}
export async function chapelAir(page){
  const states=await chapelJourney();
  const samples=Object.fromEntries(Object.entries(states).map(([name,r])=>[name,r.sample]));
  const v=await page.evaluate(async inputs=>(await import("../tests/browser/chapel-air-probe.mjs")).publicChapelLight(inputs),samples);
  console.log("Native trace, fitted card and the original reader in both projectors",JSON.stringify(v));
  for(const [name,r] of Object.entries({gpu:v.gpu,canvas:v.canvas})){
    assert.ok(r.receiver>1 && r.receiver>r.offLine+1,name+" lost the bounded streak on the solid ivory");
    assert.ok(r.withSoot>.35,name+" must attenuate the luminous spot under the heavy feed");
    assert.ok(r.emission>.15 && r.emission>r.outside+.1,name+" must clear the nave while the distant walls hold");
  }
  const p=v.stock;
  assert.ok(p.hole<75 && p.fibre>180 && p.paperSurface>180,"the actual charred hole pierces its photographed leaf");
  assert.ok(p.missesBurn>0 && p.touchesLeaf===0,"Mara can touch the fibres either side of a real aperture");
  assert.ok(p.obscuredReading>40 && p.stoppedReading===0 && p.changeAtEvidence>100,
    "the original red reader suspends her working hand at the illuminated paper");
}

// Work the hood's low toggle, as a finger on a phone would: touch it, then
// touch where it hung while the narrow trace still read the burnt book.
async function returnTheHood(page,missed,lit){
  const toggle=handhold(36,missed.sample.props[3]),narrow=handhold(36,lit.sample.props[3]);
  await touch(page,toggle.x,toggle.y);await touch(page,narrow.x,narrow.y);
  const aim=lit.sample.props[3].angle;
  await page.waitForFunction(withField,[3,aim-.0085,aim+.0085],{timeout:18000});
  const turned=await freshJourney(await page.evaluate(saved));
  assert.ok(turned.snapshot().props[5].interactive,"the returned hood must let Mara read the burnt book again");
}
export async function chapelPortrait(page,folder){
  const renderer=await page.locator("#projection").getAttribute("data-renderer");
  const {banked,fed,lit,missed}=await chapelJourney();
  await present(page,banked.save,506,renderer);await frame(page,folder,"the-banked-chapel");
  await present(page,fed.save,517,renderer);await frame(page,folder,"the-returning-column-at-the-tongue");
  await present(page,missed.save,482,renderer);
  await returnTheHood(page,missed,lit);
  await touch(page,535,422);
  await page.waitForFunction(x=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey")).actorWorldX>x,origin+495);
  await steadyCamera(page);
  await frame(page,folder,"the-book-and-the-pierced-card");
  const clasp=handhold(36,lit.sample.props[5]);
  await touch(page,clasp.x,clasp.y);await page.waitForFunction(withField,[6,1,1],{timeout:18000});
  await page.reload();await page.waitForFunction(withField,[6,1,1]);
  const back=await returnToReader(await page.evaluate(saved));
  await present(page,back,808,renderer);await frame(page,folder,"the-reader-keeps-her-place");
  assert.match(await page.locator("#location").textContent(),/Smoky Chapel/u);
  console.log("The actual hood tail and low book clasp signed the reading; walking back retained the mounted card.");
}
