// The live phone runs the ordinary paint order. For one exposure, put a
// different registration ink behind the true alpha of each sheet. Read the
// clipped company available to the projector after Mara, the bed and crew.
const cuts=[
  ["rocco-head",[0,255,0]],["rocco-coat",[255,0,255]],
  ["splint",[0,255,255]],["agnese-head",[0,0,255]],["agnese-coat",[255,255,0]],
];
function dye(image,rgb,draw){
  const sheet=document.createElement("canvas");
  sheet.width=image.width;sheet.height=image.height;
  const c=sheet.getContext("2d",{willReadFrequently:true});
  draw.call(c,image,0,0);
  const pixels=c.getImageData(0,0,sheet.width,sheet.height).data;
  let area=0;
  for(let i=3;i<pixels.length;i+=4)if(pixels[i]>208)area++;
  c.globalCompositeOperation="source-in";c.fillStyle="rgb("+rgb.join(",")+")";c.fillRect(0,0,sheet.width,sheet.height);
  return {sheet,area:area/(sheet.width*sheet.height)};
}
function register(images,draw,context,image,args){
  const file=image?.currentSrc?.split("/").pop();
  const ink=images.get(file);
  if(!ink)return draw.call(context,image,...args);
  if(!ink.stamp)ink.stamp=dye(image,ink.rgb,draw);
  const matrix=context.getTransform(),[,,w,h]=args.slice(-4);
  const scale=Math.abs(matrix.a*matrix.d-matrix.b*matrix.c);
  ink.expected=Math.max(ink.expected,w*h*scale*ink.stamp.area);
  return draw.call(context,ink.stamp.sheet,...args);
}
function measure(source,marks){
  const scale=source.width/960,visible=globalThis.paintedCamera.width;
  const w=Math.ceil(visible*scale),x=Math.floor((source.width-w)/2);
  // Read a small copy of the actual upload; the stage canvas stays accelerated.
  const sheet=document.createElement("canvas");sheet.width=w;sheet.height=Math.ceil(136*scale);
  const c=sheet.getContext("2d",{willReadFrequently:true});
  c.drawImage(source,x,Math.floor(300*scale),w,sheet.height,0,0,w,sheet.height);
  const {data}=c.getImageData(0,0,w,sheet.height);
  for(let i=0;i<data.length;i+=4){
    if(data[i+3]<205)continue;
    for(const m of marks){
      if(m.rgb.every((colour,j)=>Math.abs(colour-data[i+j])<12))m.count++;
    }
  }
  return Object.fromEntries(marks.map(m=>[m.name,Math.round(100*m.count/m.expected)]));
}
export async function survivingWard(){
  const marks=cuts.map(([name,rgb])=>({name,rgb,count:0,expected:0}));
  const images=new Map(marks.map(m=>[m.name+".webp",m]));
  const pens=globalThis.CanvasRenderingContext2D.prototype,queue=globalThis.GPUQueue.prototype;
  const draw=pens.drawImage,copy=queue.copyExternalImageToTexture;
  let timer;
  try{
    return await new Promise((resolve,reject)=>{
      timer=setTimeout(()=>reject(Error("No complete moving company reached the actual projector")),4500);
      pens.drawImage=function(image,...args){return register(images,draw,this,image,args);};
      let measured=false;
      queue.copyExternalImageToTexture=function(src,target,size){
        if(target.texture.label==="Moving company and machinery"&&marks.every(m=>m.expected>0)){
          if(!measured){measured=true;resolve(measure(src.source,marks));}
          return undefined; // The tagged sheet is for measurement only.
        }
        return copy.call(this,src,target,size);
      };
    });
  }finally{clearTimeout(timer);pens.drawImage=draw;queue.copyExternalImageToTexture=copy;}
}

export async function atThePour(){
  const pens=globalThis.CanvasRenderingContext2D.prototype,draw=pens.drawImage;
  let timer;
  try{
    await new Promise((resolve,reject)=>{
      timer=setTimeout(()=>reject(Error("The cup did not rise to the caller")),4500);
      pens.drawImage=function(image,...args){
        if(image.currentSrc?.endsWith("/truckle/art/cup.webp")){
          const m=this.getTransform();
          if(Math.atan2(m.b,m.a)<-.19)resolve();
        }
        return draw.call(this,image,...args);
      };
    });
  }finally{clearTimeout(timer);pens.drawImage=draw;}
}
