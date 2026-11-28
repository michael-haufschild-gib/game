// Read the ordinary stage's own stamped sheet. Its projected corners include
// the wet oilskin's rolling/scaling and the live camera on the phone.
export async function watchCatch(page){
  await page.addInitScript(()=>{
    let wasm,stamp=null;
    for(const key of ["instantiate","instantiateStreaming"]){
      const build=WebAssembly[key];if(!build)continue;
      WebAssembly[key]=async function(...args){
        const result=await build.apply(this,args),api=(result.instance??result).exports;
        if(api?.actor_get)wasm=api;return result;
      };
    }
    const pen=CanvasRenderingContext2D.prototype,draw=pen.strokeRect;
    function seal(c,x,y){
      const cam=globalThis.paintedCamera;
      if(!cam || !wasm || wasm.prop(0,0)!==219)return;
      const m=c.getTransform(),point=m.transformPoint({x,y}),density=c.canvas.width/960;
      const at=[point.x/density+cam.x+cam.width/2-480-18*960,point.y/(c.canvas.height/540)];
      const px=wasm.prop(4,1),py=wasm.prop(4,2),sy=.72*Math.cos(wasm.prop(4,3));
      if(Math.hypot(at[0]-px-x,at[1]-py-y*sy)<1.5)stamp={at,read:wasm.meter(3),time:performance.now()};
    }
    pen.strokeRect=function(x,y,w,h){
      const result=draw.call(this,x,y,w,h);
      if(this.strokeStyle==="#884e37" && x===4 && y===2 && w===6 && h===5)seal(this,x+w,y+h*.5);
      return result;
    };
    globalThis.mouthsCatch=()=>{
      if(!wasm || wasm.prop(0,0)!==219)return null;
      const prop=i=>({x:wasm.prop(i,1),y:wasm.prop(i,2),state:wasm.prop(i,4),touch:wasm.prop(i,6)});
      return {basket:prop(0),jaw:prop(3),paper:prop(4),under:wasm.meter(5),read:wasm.meter(3),
        back:wasm.meter(8),water:wasm.meter(1),actor:wasm.actor_get(0)-18*960,
        stamp:stamp && performance.now()-stamp.time<1000?stamp:null};
    };
  });
}
