import assert from "node:assert/strict";
import { enter,freshJourney,physicalWalk } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { shot } from "./shades.mjs";

function sheltered(room,part,fraction){
  const before=room.bare[part],after=room.registered[part];
  assert.ok(before>130 && after<before*fraction,
    "The visible painted "+part+" should cover the photographed moving body "+JSON.stringify({before,after}));
}
function visible(room,part){
  const before=room.bare[part],after=room.registered[part];
  assert.ok(before>190 && after>before*.72,
    "The body should be visible in the air beside the "+part+" "+JSON.stringify({before,after}));
}
async function photo(page,folder,j,scene,x,title){
  physicalWalk(j,scene*960+x);
  await mount(page,{...j.save(),browsing:true},scene,x);
  await page.waitForFunction(()=>performance.getEntriesByType("resource").some(r=>r.name.endsWith("/shades/gallery.webp")));
  await frame(page,folder,title);
}
export async function galleryRailPortrait(page,folder){
  const foyer=await freshJourney(),bridge=(await enter(1)).play;
  foyer.start();
  for(let n=0;n<54;n++)foyer.tick(1/60);
  const samples=[shot(foyer),shot(bridge)];
  const [boxes,iron]=await page.evaluate(async rooms=>(await import("../tests/browser/gallery-rail-probe.mjs")).surveyRails(rooms),samples);
  sheltered(boxes,"fascia",.20);sheltered(boxes,"pier",.28);visible(boxes,"open");
  sheltered(iron,"handrail",.50);sheltered(iron,"upright",.60);visible(iron,"between");
  await photo(page,folder,foyer,0,682,"the-stone-pier-in-front-of-the-raised-hand");
  await photo(page,folder,bridge,1,435,"a-listener-between-the-two-catwalk-rails");
  return {boxes,iron};
}
