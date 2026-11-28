const pigments={pan:[0,224,255],box:[251,13,217],lower:[13,243,26],middle:[237,238,11],upper:[45,44,245]};
const grips={receipt:[142,23,245],ear:[255,104,12]};
const stock=new Map([["bronze-pan","pan"],["patrons-box","box"],["neris-three-bowls","nest"]]);
function role(img,args){
  const file=img.currentSrc?.match(/\/assets\/props\/([^/]+)\.webp$/u)?.[1];
  const part=stock.get(file);
  if(part!=="nest")return part;
  return ["lower","middle","upper"][Math.floor(args[0]/256)];
}

function tint(img,key,draw){
  const sheet=document.createElement("canvas");sheet.width=img.naturalWidth;sheet.height=img.naturalHeight;
  const c=sheet.getContext("2d");draw.call(c,img,0,0);
  c.globalCompositeOperation="source-atop";c.fillStyle="rgb("+pigments[key].join(",")+")";
  c.fillRect(0,0,sheet.width,sheet.height);return sheet;
}
function pigment(data,i){
  if(data[i+3]<160)return "";
  for(const [key,colour] of Object.entries(pigments)){
    if(colour.every((v,j)=>Math.abs(v-data[i+j])<15))return key;
  }
  return "";
}
function penMark(original,style,ink,tint){
  return function(...args){
    if(this[style]!==ink)return original.apply(this,args);
    this[style]="rgb("+tint.join(",")+")";
    try{return original.apply(this,args);}finally{this[style]=ink;}
  };
}
function gripInk(source,base,p,dx,dy,colour){
  const sx=source.width/960,sy=source.height/540;
  const cx=(21*960+p.x+dx-base)*sx,cy=(p.y+dy)*sy;
  const x0=Math.floor(cx-8*sx),y0=Math.floor(cy-8*sy);
  const c=document.createElement("canvas");c.width=Math.ceil(16*sx);c.height=Math.ceil(16*sy);
  const ctx=c.getContext("2d",{willReadFrequently:true});
  ctx.drawImage(source,x0,y0,c.width,c.height,0,0,c.width,c.height);
  const data=ctx.getImageData(0,0,c.width,c.height).data;
  let area=0,nearest=Infinity;
  for(let n=0;n<data.length;n+=4){
    if(data[n+3]<160 || !colour.every((v,i)=>Math.abs(v-data[n+i])<18))continue;
    const x=(x0+(n/4)%c.width+.5-cx)/sx,y=(y0+Math.floor(n/4/c.width)+.5-cy)/sy;
    nearest=Math.min(nearest,Math.hypot(x,y));area++;
  }
  return {area:area/(sx*sy),nearest};
}
function footing(source,pan,base,key){
  const sx=source.width/960,sy=source.height/540;
  const x0=Math.floor((21*960+pan.x-base-31)*sx),py=pan.y+13;
  const w=Math.ceil(62*sx),h=Math.ceil(66*sy),y0=Math.floor((py-43)*sy);
  const c=document.createElement("canvas");c.width=w;c.height=h;
  const ctx=c.getContext("2d",{willReadFrequently:true});ctx.drawImage(source,x0,y0,w,h,0,0,w,h);
  const data=ctx.getImageData(0,0,w,h).data,counts={pan:0,box:0,lower:0,middle:0,upper:0};
  let deepest=-Infinity,contact=0;
  for(let x=0;x<w;x++){
    let foot=-Infinity;
    for(let y=0;y<h;y++){
      const dye=pigment(data,(y*w+x)*4);
      if(dye)counts[dye]++;
      if(dye===key)foot=y;
    }
    if(!Number.isFinite(foot))continue;
    const footY=(y0+foot+.5)/sy,against=footY-py;
    deepest=Math.max(deepest,against);
    if(against< -6 || against>3)continue;
    const first=foot+1,last=Math.min(h,first+Math.ceil(9*sy));
    for(let y=first;y<last;y++){
      if(pigment(data,(y*w+x)*4)==="pan"){contact++;break;}
    }
  }
  return {counts,deepest,contactWidth:contact/sx};
}

// Register the original alphas inside their real transforms and clips. All
// later paint, hands and the front walls of the nest retain their occlusion.
// The marked proof frame is read on its way to the company texture; the user
// sees the ordinary frame before and after it.
export async function loadedBench(){
  const pen=CanvasRenderingContext2D.prototype,queue=GPUQueue.prototype;
  const draw=pen.drawImage,copy=queue.copyExternalImageToTexture,fill=pen.fill,stroke=pen.stroke;
  const pieces=new Map();let seen=new Set(),timer;
  try{
    return await new Promise((resolve,reject)=>{
      timer=setTimeout(()=>reject(Error("Missing projected scale stock "+JSON.stringify([...pieces.keys()]))),15000);
      pen.fill=penMark(fill,"fillStyle","#c5ad81",grips.receipt);
      pen.stroke=penMark(stroke,"strokeStyle","#cdac70",grips.ear);
      pen.drawImage=function(img,...args){
        const key=role(img,args);
        if(!key)return draw.call(this,img,...args);
        if(!pieces.has(key))pieces.set(key,tint(img,key,draw));
        seen.add(key);return draw.call(this,pieces.get(key),...args);
      };
      queue.copyExternalImageToTexture=function(src,dst,size){
        if(dst.texture.label!=="Moving company and machinery")return copy.call(this,src,dst,size);
        const ready=seen.size===5,marked=seen.size>0;seen=new Set();
        if(!ready)return marked?undefined:copy.call(this,src,dst,size);
        try{
          const w=globalThis.weighingBench(),base=w.camera.x+w.camera.width/2-480;
          const left=footing(src.source,w.props[0],base,"box"),right=footing(src.source,w.props[1],base,"lower");
          const ears=[-29,29].map((dx,id)=>gripInk(src.source,base,w.props[id],dx,11,grips.ear));
          const thumb=gripInk(src.source,base,w.props[5],0,0,grips.receipt);
          resolve({left,right,ears,thumb,witness:{extension:w.drawer,port:w.props[0].y,starboard:w.props[1].y}});
        }catch(error){reject(error);}
        return undefined;
      };
    });
  }finally{clearTimeout(timer);pen.drawImage=draw;pen.fill=fill;pen.stroke=stroke;queue.copyExternalImageToTexture=copy;}
}
