import { join } from "node:path";

const installed=new WeakSet();
async function prepare(page){
  if(installed.has(page))return;
  await page.addInitScript(()=>{
    const seed=sessionStorage.getItem("public-stage-checkpoint");
    if(seed){
      localStorage.setItem("ninth-bell.journey",seed);
      sessionStorage.removeItem("public-stage-checkpoint");
    }
  });
  installed.add(page);
}
export async function mount(page,save,scene,center,renderer="WebGPU"){
  await prepare(page);
  const checkpoint={...save,cameraX:scene*960+center};
  await page.evaluate(seed=>sessionStorage.setItem("public-stage-checkpoint",JSON.stringify(seed)),checkpoint);
  await page.reload();
  await page.waitForFunction(()=>globalThis.document.querySelector("#theatre").dataset.started==="true");
  await page.waitForFunction(mode=>globalThis.document.querySelector("#projection").dataset.renderer===mode,renderer);
  await page.evaluate(()=>new Promise(done=>globalThis.requestAnimationFrame(()=>globalThis.requestAnimationFrame(done))));
}
export async function frame(page,folder,name){
  if(folder)await page.screenshot({path:join(folder,name+".jpg"),type:"jpeg",quality:86});
}
export async function steadyCamera(page){
  await page.waitForFunction(()=>{
    const s=JSON.parse(localStorage.getItem("ninth-bell.journey"));
    const c=globalThis.document.querySelector(".projection").getBoundingClientRect();
    const width=Math.max(375,Math.min(960,540*c.width/c.height));
    const lead=Math.min(214,Math.max(110,width*.33));
    return s.browsing || Math.abs(s.cameraX-s.actorWorldX-s.posture.facing*lead)<1.1;
  },undefined,{timeout:12000});
}
