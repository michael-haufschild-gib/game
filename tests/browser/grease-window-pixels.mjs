// Isolate two pigments for one submitted frame. The real paper, clip masks,
// lamp, optical gain, neighbouring props and people still cover them.
const wire="#f4e4b1",high="#ead8aa",front="#ddc998";
function dots(ctx,m,[left,top,width,height],ink){
  const a=m.transformPoint({x:left,y:top}),b=m.transformPoint({x:left+width,y:top+height});
  const pixels=ctx.getImageData(Math.floor(a.x),Math.floor(a.y),Math.max(1,Math.ceil(b.x-a.x)),Math.max(1,Math.ceil(b.y-a.y))).data;
  let count=0;
  for(let n=0;n<pixels.length;n+=4)if(ink(pixels[n],pixels[n+1],pixels[n+2]))count++;
  return count/(Math.hypot(m.a,m.b)*Math.hypot(m.c,m.d));
}
// The company canvas feeds a GPU texture; read the frame from a CPU-side copy.
function readable(source){
  const copy=globalThis.document.createElement("canvas");
  copy.width=source.width;copy.height=source.height;
  const ctx=copy.getContext("2d",{willReadFrequently:true});
  ctx.drawImage(source,0,0);return ctx;
}
const bright=(r,g,b)=>g>r+58 && b>r+58;
const raised=(r,g,b)=>r>g+60 && b>g+58;
function count(ctx,m){
  return {
    left:dots(ctx,m,[520,324,17,22],bright),right:dots(ctx,m,[554,311,27,35],bright),
    joined:dots(ctx,m,[549,320,3.5,24],bright),rightCut:dots(ctx,m,[551,306,32,14],raised),
    leftCut:dots(ctx,m,[501,306,32,14],raised),
  };
}
export async function projectedWindow(){
  const proto=globalThis.CanvasRenderingContext2D.prototype,q=globalThis.GPUQueue.prototype;
  const original=proto.stroke,copy=q.copyExternalImageToTexture;
  let matrix,canvas,timer;
  try{
    return await new Promise((resolve,reject)=>{
      timer=setTimeout(()=>reject(Error("The working spring did not reach the stage")),12000);
      proto.stroke=function(...args){
        const pigment=this.strokeStyle;
        if(pigment===wire)this.strokeStyle="#00ffff";
        if(pigment===high)this.strokeStyle="#ff00ff";
        try{original.apply(this,args);}finally{this.strokeStyle=pigment;}
        if(pigment===front){matrix=this.getTransform();canvas=this.canvas;}
      };
      q.copyExternalImageToTexture=function(src,dst,size){
        if(dst.texture.label!=="Moving company and machinery" || src.source!==canvas)return copy.call(this,src,dst,size);
        try{resolve(count(readable(canvas),matrix));}catch(error){reject(error);}
        return undefined;
      };
    });
  }finally{clearTimeout(timer);proto.stroke=original;q.copyExternalImageToTexture=copy;}
}
