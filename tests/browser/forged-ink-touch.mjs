import assert from "node:assert/strict";
import { worldPoint } from "./mobile.mjs";

export async function watchInk(page){
  await page.addInitScript(()=>{
    let w;
    for(const key of ["instantiate","instantiateStreaming"]){
      const build=WebAssembly[key];if(!build)continue;
      WebAssembly[key]=async function(...args){
        const result=await build.apply(this,args),api=(result.instance??result).exports;
        if(api?.actor_get)w=api;return result;
      };
    }
    globalThis.inkRead=()=>{
      if(!w || w.prop(0,0)!==709)return null;
      const props=Array.from({length:7},(_,i)=>({x:w.prop(i,1),y:w.prop(i,2),state:w.prop(i,4)}));
      return {props,corner:props[2],pad:props[6],read:w.meter(3),compare:w.meter(0),
        peel:w.meter(11),tent:w.meter(12),wet:w.meter(13),pin:w.meter(14),water:w.meter(15),fed:w.meter(16),
        actor:w.actor_get(0)-51*960,line:globalThis.document.querySelector("#line")?.textContent};
    };
  });
}
export const read=page=>page.evaluate(()=>globalThis.inkRead());
export const saved=page=>page.evaluate(()=>JSON.parse(localStorage.getItem("ninth-bell.journey")));
export const pixels=page=>page.evaluate(async()=>(await import("../tests/browser/forged-ink-probe.mjs")).projectedInk());
export async function until(page,condition,arg,label){
  try{await page.waitForFunction(condition,arg,{timeout:20000});}
  catch(error){throw new Error(label+" "+JSON.stringify(await read(page)),{cause:error});}
  return read(page);
}
async function point(page,x,y){
  const p=await worldPoint(page,51*960+x,y),box=await page.locator("#projection").boundingBox();
  assert.ok(p[0]>box.x && p[0]<box.x+box.width && p[1]>box.y && p[1]<box.y+box.height,
    "The photographed fitting must be within the stage "+JSON.stringify({x,y,p,box}));
  return p;
}
export async function tap(page,x,y){await page.touchscreen.tap(...await point(page,x,y));}
const contact=([x,y])=>[{x,y,radiusX:3,radiusY:3}];
export const lift=client=>client.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
async function touch(client,type,xy){await client.send("Input.dispatchTouchEvent",{type,touchPoints:contact(xy)});}
export async function pull(page,client,id,from,to){
  await touch(client,"touchStart",await point(page,...from));
  await until(page,i=>globalThis.inkRead()?.props[i].state===1,id,"Mara did not grasp fitting "+id);
  const mid=from.map((v,i)=>(v+to[i])/2);
  for(const [x,y] of [mid,to])await touch(client,"touchMove",await point(page,x,y));
}
export async function lowerSwatch(page,client,id){
  const s=await read(page),p=s.props[id],x=p.x-23,y=381-(p.y-298)*.55;
  await pull(page,client,id,[x,y],[x,381-(336-298)*.55]);
  await lift(client);
  return until(page,i=>Math.abs(globalThis.inkRead().props[i].y-336)<3 && globalThis.inkRead().props[i].state!==1,
    id,"The free end must dip, with its ink spot still above the water");
}
