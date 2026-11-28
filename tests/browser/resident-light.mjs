import assert from "node:assert/strict";
import { slideLamp } from "./costume-light.mjs";
import { enter } from "../../web/app/game/testing/gestures-fixture.mjs";
import { frame,mount } from "./checkpoint-stage.mjs";
import { dyeFor } from "../../web/app/cast/company/wardrobe-joints.js";

function surfaces(name,projector,parts,issues){
  for(const piece of ["head","coat"]){
    const {coverage,reversed,signal}=parts[piece];
    if(coverage<=12||reversed<=1||signal<=10)issues.push({name,projector,piece,coverage,reversed,signal});
  }
}
function verify(samples,projector,issues){
  const family=new Map(),members=samples.flatMap(sample=>sample[projector]);
  for(const {name,parts,outside} of members){
    if(outside)issues.push({projector,name,outside});
    surfaces(name,projector,parts,issues);
    for(const piece of ["upper","lower","palm","thigh","stocking","shoe"]){
      const key=dyeFor(name)+"/"+piece,prior=family.get(key)??{coverage:0,reversed:0};
      prior.coverage+=parts[piece].coverage;prior.reversed+=parts[piece].reversed;family.set(key,prior);
    }
  }
  assert.equal(new Set(members.map(p=>p.name)).size,17);
  for(const [piece,r] of family)if(r.coverage<=3||!r.reversed)issues.push({projector,piece,...r});
  return {cast:members.length,joints:family.size,head:members.reduce((n,p)=>n+p.parts.head.reversed,0),
    coat:members.reduce((n,p)=>n+p.parts.coat.reversed,0)};
}
async function shade(page){
  const g=await enter(46),{scene,props,targetX,shadowX}=g.play.snapshot();
  const out=await page.evaluate(async r=>(await import("../tests/browser/resident-light-iron-probe.mjs")).shadeTheApron(r),
    {scene,props,targetX,shadowX});
  const {port:p,iron:i,unprinted}=out;
  assert.ok(p.count>15&&p.exposed>15&&p.portError<3&&i.count>15&&i.exposed>20,JSON.stringify(out));
  assert.ok(i.covered<2&&i.second>15&&i.mixtureError<3,JSON.stringify(out));
  assert.deepEqual(unprinted.slit,[192,185,171,255]);
  assert.ok(unprinted.blocked[0]<183&&unprinted.blocked[3]===255&&unprinted.air[3]===0,JSON.stringify(unprinted));
  return out;
}
export async function residentLighting(page,folder){
  const first=await page.evaluate(async()=>(await import("../tests/browser/resident-light-atlas-probe.mjs")).firstWardrobe());
  assert.equal(first.empty,0);assert.equal(first.requestsAtFirst,1);
  assert.ok(first.first.endsWith("/relighting/residents.png")&&first.independent&&first.gathered);
  assert.ok(Math.abs(first.bandV-.48)<.0001&&Math.abs(first.endV-.69)<.0001);
  const saves=await slideLamp(page);
  const data=await page.evaluate(async records=>(await import("../tests/browser/resident-light-probe.mjs")).residentOptics(records),saves);
  assert.ok(data.east-data.west>170);
  assert.ok(data.features.every(v=>v.coverage>150&&v.rise>6),JSON.stringify(data.features));
  assert.ok(data.samples.every(r=>r.edge<=1),JSON.stringify(data.samples.map(r=>r.edge)));
  const issues=[],gpu=verify(data.samples,"gpu",issues),canvas=verify(data.samples,"canvas",issues);
  assert.deepEqual(issues,[],"Every face, coat, and dye's working joints should turn in the crossed light");
  console.log("Footlight across all photographed residents; register and iron aperture.",{gpu,canvas,edge:data.samples.map(r=>r.edge),
    easternRail:data.east,westernRail:data.west,iron:await shade(page)});
  const cook=await enter(16);await mount(page,{...cook.play.save(),browsing:true},16,185);
  await page.waitForFunction(()=>performance.getEntriesByType("resource").some(r=>r.name.endsWith("/relighting/residents.png")));
  await frame(page,folder,"the-girl-at-neris-working-hand");
}
