// Observe the production instance and its submitted camera without driving either.
export async function watchRecorder(page){
  await page.addInitScript(()=>{
    let engine;
    for(const name of ["instantiateStreaming","instantiate"]){
      const build=WebAssembly[name];
      if(!build)continue;
      WebAssembly[name]=async function(...args){
        const result=await build.apply(this,args);
        if(result.instance?.exports.actor_get)engine=result.instance.exports;
        return result;
      };
    }
    const touch=[],lines=[];
    function state(){
      const s=JSON.parse(localStorage.getItem("ninth-bell.journey"));
      const w=engine,actor=w&&[0,1,2,4,5,6,11].map(w.actor_get);
      const props=w&&Array.from({length:Math.min(10,w.count())},(_,id)=>
        [0,1,2,4,5,6,7].map(f=>w.prop(id,f)));
      return {saved:s?.locations?.find(r=>r.scene===13)?.machine,actor,props,
        live:globalThis.paintedCamera,camera:s?.cameraX,line:document.querySelector("#line")?.textContent};
    }
    function record(e){
      const s=state(),canvas=document.querySelector(".projection");
      const camera=s.live;
      if(!canvas || !camera)return;
      const rect=canvas.getBoundingClientRect(),scale=rect.width/camera.width;
      const point=[camera.x+(e.clientX-rect.left)/scale-13*960,camera.y+(e.clientY-rect.top)/scale];
      touch.push({event:e.type,target:e.target.id,client:[e.clientX,e.clientY],point,radius:22/scale,s});
      if(touch.length>8)touch.shift();
    }
    document.addEventListener("pointerdown",record);
    document.addEventListener("pointerup",record);
    document.addEventListener("DOMContentLoaded",()=>{
      const line=document.querySelector("#line");
      if(line)new MutationObserver(()=>{lines.push(line.textContent);if(lines.length>8)lines.shift();})
        .observe(line,{childList:true});
    });
    globalThis.recorderTouch=()=>({state:state(),touch,lines});
  });
}
export async function recorderProblem(page,step,error){
  const diagnosis=await page.evaluate(()=>globalThis.recorderTouch?.());
  throw new Error(step+" "+JSON.stringify(diagnosis),{cause:error});
}
