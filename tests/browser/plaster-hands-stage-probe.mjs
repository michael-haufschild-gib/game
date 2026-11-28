export async function watchHands(page){
  await page.addInitScript(()=>{
    let wasm;const photographed=new Set();
    for(const key of ["instantiate","instantiateStreaming"]){
      const make=WebAssembly[key];if(!make)continue;
      WebAssembly[key]=async function(...args){
        const result=await make.apply(this,args),api=(result.instance??result).exports;
        if(api?.actor_get)wasm=api;
        return result;
      };
    }
    const pen=CanvasRenderingContext2D.prototype,paint=pen.drawImage;
    pen.drawImage=function(image,...args){
      const result=paint.call(this,image,...args);
      if(image.src?.endsWith("the-three-plaster-hands.webp") && args.length===8 &&
        args[2]===256 && args[6]===256 && this.canvas.width>=960)photographed.add(args[0]/256);
      return result;
    };
    globalThis.plasterRead=()=>{
      if(!wasm || wasm.prop(0,0)!==605)return null;
      const props=Array.from({length:9},(_,id)=>({id,kind:wasm.prop(id,0),x:wasm.prop(id,1),
        y:wasm.prop(id,2),state:wasm.prop(id,4),interactive:wasm.prop(id,6)===1}));
      return {props,ray:[wasm.meter(4),wasm.meter(7)],found:wasm.meter(3),actor:wasm.actor_get(0)-43*960,
        shoots:photographed.size,line:document.querySelector("#line").textContent};
    };
  });
}
