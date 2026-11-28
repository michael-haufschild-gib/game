// Read the tongue actually stroked by the public stage while the native
// balance is unloading. Looking only at the basket origin misses that stroke.
export function watchScale(){
  let wasm,foot=null;const readings=[];
  for(const key of ["instantiate","instantiateStreaming"]){
    const make=WebAssembly[key];if(!make)continue;
    WebAssembly[key]=async function(...args){
      const result=await make.apply(this,args),api=(result.instance??result).exports;
      if(api?.actor_get)wasm=api;return result;
    };
  }
  const pen=CanvasRenderingContext2D.prototype,move=pen.moveTo,stroke=pen.stroke;
  const starts=new WeakMap();
  pen.moveTo=function(x,y){starts.set(this,x===588.6?y:null);return move.call(this,x,y);};
  pen.stroke=function(...args){
    const result=stroke.apply(this,args),y=starts.get(this);
    if(Number.isFinite(y) && this.strokeStyle==="#c8a16e" && wasm?.prop(0,0)===204){
      foot=y;
      if(readings.length<90 && wasm.prop(1,4)===1)readings.push([y,wasm.meter(4)]);
    }
    return result;
  };
  globalThis.millScale=()=>{
    if(wasm?.prop(0,0)!==204)return null;
    return {foot,readings,pocket:wasm.meter(41),weight:wasm.meter(4),fine:wasm.prop(1,4),gate:wasm.prop(5,4),
      tag:[wasm.prop(6,1),wasm.prop(6,2)],basket:[wasm.prop(1,1),wasm.prop(1,2)],actor:wasm.actor_get(0)-15*960,
      line:document.querySelector("#line").textContent};
  };
}
