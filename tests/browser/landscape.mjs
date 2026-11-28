import assert from "node:assert/strict";
import { enter } from "../../web/app/game/testing/gestures-fixture.mjs";
import { mount } from "./checkpoint-stage.mjs";
import { worldPoint } from "./mobile.mjs";

function rectangles(){
  const ids=["picture","surtitles","line","sound"];
  return ids.map(id=>{
    const r=globalThis.document.getElementById(id).getBoundingClientRect();
    return {left:r.left,top:r.top,right:r.right,bottom:r.bottom};
  });
}
export async function landscapeCaptions(page) {
  const g=await enter(4);
  for(const [width,height] of [[844,390],[667,375]]) {
    await page.setViewportSize({width,height});
    await mount(page,g.play.save(),4,526);
    const mouth=g.item(8);
    const pt=await worldPoint(page,g.origin+mouth.x,mouth.y);
    await page.touchscreen.tap(...pt);
    await page.waitForFunction(()=>globalThis.document.getElementById("line").textContent.includes("weed catches"),undefined,{timeout:15000});
    const [picture,strip,line,sound]=await page.evaluate(rectangles);
    assert.ok(picture.bottom<=strip.top+1 && line.bottom<=height,"the line needs its own rows below the picture");
    assert.ok(sound.top>=0 && sound.right<=width && sound.bottom<strip.top);
    const p=await worldPoint(page,g.origin+439,402);
    assert.ok(p[0]>=0 && p[0]<width && p[1]>=picture.top && p[1]<picture.bottom);
    assert.equal(await page.evaluate(([x,y])=>globalThis.document.elementFromPoint(x,y)?.closest("#picture")?.id,p),"picture");
    console.log("Landscape caption and lower gauge", {width,height,stripTop:strip.top,pictureBottom:picture.bottom,mouthY:p[1]});
  }
}
