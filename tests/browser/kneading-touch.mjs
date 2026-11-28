import assert from "node:assert/strict";
import { worldPoint } from "./mobile.mjs";

export async function listenAtBoard(page){
  await page.addInitScript(()=>{
    let current;
    for(const key of ["instantiate","instantiateStreaming"]){
      const build=WebAssembly[key];
      if(!build)continue;
      WebAssembly[key]=async function(...args){
        const built=await build.apply(this,args),api=(built.instance??built).exports;
        if(api?.supper_read)current=api;
        return built;
      };
    }
    globalThis.kneadingAt=()=>{
      if(!current)return null;
      const f=current.supper_read;
      const pin=Array.from({length:current.count()},(_,i)=>i).find(i=>current.prop(i,0)===1202);
      return {held:pin!==undefined && current.prop(pin,4)===1,x:158+87*f(37),shape:f(21),milk:f(20),
        commit:f(1),left:f(38),right:f(39),width:f(45),result:f(40)};
    };
  });
}
export const readBoard=page=>page.evaluate(()=>globalThis.kneadingAt());
export async function until(page,condition,arg,message){
  try{await page.waitForFunction(condition,arg,{timeout:18000});}
  catch(error){throw new Error(message+" "+JSON.stringify(await readBoard(page)),{cause:error});}
  return readBoard(page);
}
export async function moveFinger(page,client,type,pinX){
  const [x,y]=await worldPoint(page,15*960+pinX+25,357);
  const b=await page.locator("#projection").boundingBox();
  assert.ok(x>b.x && x<b.x+b.width && y>b.y && y<b.y+b.height,"Mara’s right pin handle must stay in the phone crop");
  await client.send("Input.dispatchTouchEvent",{type,touchPoints:[{x,y,radiusX:2,radiusY:2}]});
}
export const lift=client=>client.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
export const saved=page=>page.evaluate(()=>JSON.parse(globalThis.localStorage.getItem("ninth-bell.journey")));
