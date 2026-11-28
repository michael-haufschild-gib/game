function centroid(source,camera,body){
  const scale=source.width/960,origin=camera.x+(camera.width-960)/2;
  const left=Math.floor((body.actor-origin-40)*scale),top=Math.floor((body.feet-89)*scale);
  const c=document.createElement("canvas");c.width=Math.ceil(80*scale);c.height=Math.ceil(80*scale);
  const read=c.getContext("2d",{willReadFrequently:true});
  read.drawImage(source,left,top,c.width,c.height,0,0,c.width,c.height);
  const ink=read.getImageData(0,0,c.width,c.height).data;
  let x=0,y=0,pixels=0;
  for(let n=0;n<ink.length;n+=4){
    if(ink[n]>14 || ink[n+1]<224 || ink[n+2]<237 || ink[n+3]<205)continue;
    x+=n/4%c.width;y+=Math.floor(n/4/c.width);pixels++;
  }
  return {...body,pixels,x:origin+(x/Math.max(1,pixels)+left)/scale,y:(y/Math.max(1,pixels)+top)/scale};
}
export async function observeFold(moving){
  const pen=globalThis.CanvasRenderingContext2D.prototype,queue=globalThis.GPUQueue.prototype;
  const fill=pen.fill,copy=queue.copyExternalImageToTexture;
  let timer,posed;
  try{
    return await new Promise((resolve,reject)=>{
      timer=setTimeout(()=>reject(Error("The carried fold did not reach the projection: "+JSON.stringify(globalThis.measuringApron()))),14500);
      pen.fill=function(...args){
        if(this.fillStyle!=="#a07144")return fill.apply(this,args);
        const b=globalThis.measuringApron();
        if(b.kind!==3 || moving && (b.v>=-15 || b.actor>15*960+619))return fill.apply(this,args);
        posed=b;
        this.save();this.fillStyle="#00f0fb";fill.apply(this,args);this.restore();
        return undefined;
      };
      queue.copyExternalImageToTexture=function(src,dest,size){
        if(!posed || dest.texture.label!=="Moving company and machinery")return copy.call(this,src,dest,size);
        try{resolve(centroid(src.source,globalThis.paintedCamera,posed));}catch(e){reject(e);}
        return undefined;
      };
    });
  } finally{clearTimeout(timer);pen.fill=fill;queue.copyExternalImageToTexture=copy;}
}
