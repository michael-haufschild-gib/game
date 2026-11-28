import assert from "node:assert/strict";
import { onLanding } from "../../web/app/cast/costume/wet-costume/shore-fixture.mjs";
import { frame,mount,steadyCamera } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";
import { observeWardrobe } from "./wicket-first-paint-probe.mjs";

async function press(page,x,y){
  await steadyCamera(page);
  const point=await worldPoint(page,55*960+x,y);
  assert.ok(point[0]>0&&point[0]<390&&point[1]>0&&point[1]<844,"the physical fitting must be on the phone");
  await page.touchscreen.tap(...point);
}
async function appeal(page,folder){
  await press(page,90,467);
  await page.waitForFunction(()=>{
    const s=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    return s.feetY>460 && s.wetCostumes?.mara?.some(x=>x>170);
  },undefined,{timeout:18000});
  await press(page,60,423);
  await page.getByText(/Come round the back of the office first/u).waitFor({timeout:14000});
  await page.waitForFunction(()=>globalThis.quayWardrobe().jaws>=3,undefined,{timeout:10000});
  await frame(page,folder,"the-clerk-speaks-across-the-girls-scrap");
  await page.waitForFunction(()=>{
    const s=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    return s.posture.support===56&&Math.abs(s.feetY-423)<1&&s.wetCostumes?.mara?.some(x=>x>68);
  },undefined,{timeout:13000});
}
async function tornReturn(page,save){
  await page.evaluate(()=>sessionStorage.setItem("observe-quay-wardrobe","torn"));
  await mount(page,{...save,browsing:true},55,126);
  const first=await page.evaluate(()=>globalThis.quayWardrobe().first);
  assert.deepEqual(first,["clerk-coat","clerk-face"],"the quay and other resident should open while the girl's sheet is missing");
  await page.evaluate(()=>globalThis.mendQuaySheet());
  await page.waitForFunction(()=>globalThis.quayWardrobe().seen.includes("girl-face"),undefined,{timeout:10000});
}
export async function quayCaller(page,folder){
  await page.addInitScript(observeWardrobe);
  await page.evaluate(()=>sessionStorage.setItem("observe-quay-wardrobe","1"));
  try {
    const {play}=await onLanding(),r=play.snapshot(375);
    await mount(page,{...play.save(),browsing:true},55,176);
    const first=await page.evaluate(()=>globalThis.quayWardrobe());
    assert.deepEqual(first.first,["clerk-coat","clerk-face","girl-coat","girl-face"]);
    assert.equal(first.jaws,0,"the clerk must have a closed mouth until Mara reaches the wicket");
    await appeal(page,folder);
    const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")));
    await mount(page,{...saved,browsing:true},55,126);
    const returned=await page.evaluate(()=>globalThis.quayWardrobe());
    assert.deepEqual(returned.first,first.first,"their engraved faces must already be on the returning quay");
    assert.equal(returned.jaws,0,"a restored encounter must not repeat the clerk's spoken line");
    await frame(page,folder,"the-caller-keeps-the-original");
    const room={origin:r.origin,terrain:r.terrain,ride:r.ride,wicket:r.wicket,props:r.props};
    const result=await page.evaluate(async s=>(await import("../tests/browser/wicket-material-probe.mjs")).impression(s),room);
    for(const subject of [result.girl,result.clerk]){
      assert.ok(subject.face>90&&subject.sleeves>12&&subject.shoes>15,JSON.stringify(subject));
      assert.equal(subject.boots,2);
      assert.ok(subject.heel<.12&&subject.contact<.12,JSON.stringify(subject));
    }
    assert.ok(result.scrap>65&&result.eyeClear>4&&result.fold<1.5&&result.originalGap>15,JSON.stringify(result));
    await tornReturn(page,saved);
    console.log("On the timber quay, the girl held two separate sheets and the clerk answered from his own face.",result);
  }finally{await page.evaluate(()=>sessionStorage.removeItem("observe-quay-wardrobe"));}
}
