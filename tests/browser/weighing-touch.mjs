import assert from "node:assert/strict";
import { worldPoint } from "./mobile.mjs";

const origin=21*960;
export const readBench=page=>page.evaluate(()=>globalThis.weighingBench());

export async function watchBalance(page){
  await page.addInitScript(()=>{
    let w;
    for(const name of ["instantiate","instantiateStreaming"]){
      const make=WebAssembly[name];
      if(!make)continue;
      WebAssembly[name]=async function(...args){
        const result=await make.apply(this,args),exports=(result.instance??result).exports;
        if(exports?.actor_get)w=exports;
        return result;
      };
    }
    function progress(){
      const saved=JSON.parse(localStorage.getItem("ninth-bell.journey"));
      const log=saved?.playtest?.rooms?.find(r=>r.scene===21);
      return {placements:log?.placements??0,inspections:log?.inspections??0,found:saved?.findings?.includes(21)};
    }
    globalThis.weighingBench=()=>{
      if(!w || w.prop(0,0)!==300)return null;
      const props=Array.from({length:7},(_,id)=>({id,x:w.prop(id,1),y:w.prop(id,2),angle:w.prop(id,3),
        state:w.prop(id,4),visible:w.prop(id,5),touch:w.prop(id,6)}));
      return {props,drawer:w.meter(12),honest:w.meter(13),equal:w.meter(14),tare:w.meter(15),settled:w.meter(16),
        zero:w.meter(8),read:w.meter(3),x:w.actor_get(0)-21*960,feet:w.actor_get(1),
        ...progress(),
        line:globalThis.document.querySelector("#line")?.textContent,camera:globalThis.paintedCamera};
    };
  });
}

export async function until(page,check,value,label){
  try{await page.waitForFunction(check,value,{timeout:26000});}
  catch(error){throw new Error(label+" "+JSON.stringify(await readBench(page)),{cause:error});}
  return readBench(page);
}

async function slide(client,a,b){
  const point=(x,y)=>[{x,y,radiusX:4,radiusY:4}];
  await client.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:point(...a)});
  try{
    for(const t of [.33,.67,1]){
      const [x,y]=a.map((v,i)=>v+(b[i]-v)*t);
      await client.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:point(x,y)});
    }
  }finally{await client.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
}

export async function centreBench(page,client,x){
  for(let i=0;i<5;i++){
    const camera=await page.evaluate(()=>globalThis.paintedCamera);
    const centre=camera.x+camera.width/2;
    const distance=origin+x-centre;
    if(Math.abs(distance)<9)return;
    const y=120,start=await worldPoint(page,centre,y);
    const shift=Math.sign(distance)*Math.min(Math.abs(distance),camera.width*.39);
    const end=await worldPoint(page,centre-shift,y);
    await slide(client,start,end);
    await page.waitForFunction(last=>Math.abs(globalThis.paintedCamera.x-last)>3,camera.x,{timeout:4500});
  }
  throw Error("Could not frame the scale with a swipe "+JSON.stringify(await readBench(page)));
}

async function screen(page,x,y){
  const p=await worldPoint(page,origin+x,y);
  const box=await page.locator("#projection").boundingBox();
  assert.ok(p[0]>box.x+2 && p[0]<box.x+box.width-2 && p[1]>box.y+2 && p[1]<box.y+box.height-2,
    "The working point must be inside the photographed stage "+JSON.stringify({x,y,p,box}));
  return p;
}

function placed(page,before,id){
  return until(page,([n,i])=>{
    const s=globalThis.weighingBench();return s && s.placements>n && s.props[i].state!==1;
  },[before.placements,id],"Mara did not release fitting "+id);
}

export async function rail(page,client,id,target){
  const initial=await readBench(page),p=initial.props[id],offset=[-29,29,0][id];
  await centreBench(page,client,(p.x+target)/2+offset);
  const before=await readBench(page),part=before.props[id],y=part.y+(id===2?0:11);
  const start=await screen(page,part.x+offset,y),end=await screen(page,target+offset,y);
  await slide(client,start,end);
  return placed(page,before,id);
}

export async function transfer(page,client,id,pan){
  const before=await readBench(page),p=before.props[id];
  const support=pan===null?null:before.props[pan];
  const aim=support?[support.x,support.y+13]:id===3?[290,405]:[683,402];
  await centreBench(page,client,(p.x+aim[0])/2);
  const item=(await readBench(page)).props[id];
  await page.touchscreen.tap(...await screen(page,item.x+3,item.y-(id===4?8:2)));
  await page.touchscreen.tap(...await screen(page,...aim));
  const set=await placed(page,before,id);
  assert.equal(set.props[id].state,pan===null?0:2,"The load must actually reach its support: "+JSON.stringify(set));
}

export async function takeSlip(page,client){
  const first=await readBench(page);
  await centreBench(page,client,first.props[5].x+77);
  const before=await readBench(page),slip=before.props[5];
  assert.ok(slip.visible && slip.touch && slip.x<before.props[3].x-24,JSON.stringify(before));
  await page.touchscreen.tap(...await screen(page,slip.x,slip.y));
  return until(page,n=>(globalThis.weighingBench()?.inspections??0)>n,before.inspections,"The exposed receipt escaped her hand");
}

export async function standBack(page,client){
  await centreBench(page,client,475);
  await page.touchscreen.tap(...await screen(page,475,423));
  await until(page,()=>Math.abs(globalThis.weighingBench().x-475)<5,null,"Mara must stand clear of both pans");
  await centreBench(page,client,475);
}
