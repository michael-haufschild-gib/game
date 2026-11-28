// Registration ink follows the actual transparent cards through the gutter,
// working cast and the final company upload. Only the measured frame is held.
const pupil=[71,84,100,67],green=[0,255,0],pink=[255,0,255],blue=[0,64,255];
const skin=["#b49470","#c7a47b"],thumbInk=["#00ffff","#ffff00"];
const cyan=[0,255,255],yellow=[255,255,0];
const close=(data,i,colour)=>colour.every((v,j)=>Math.abs(data[i+j]-v)<16);
function canvas(w,h){
  const s=document.createElement("canvas");s.width=w;s.height=h;
  return s.getContext("2d",{willReadFrequently:true});
}
function stamp(draw,art,box,colour,part){
  const [sx,sy,w,h]=box,c=canvas(w,h);
  draw.call(c,art,sx,sy,w,h,0,0,w,h);
  c.globalCompositeOperation="source-atop";c.fillStyle="rgb("+colour.join(",")+")";
  c.fillRect(...part);
  const data=c.getImageData(...part).data;
  let ink=0;
  for(let n=3;n<data.length;n+=4)if(data[n]>205)ink++;
  return {sheet:c.canvas,ink};
}
function stencil(c,size,dx,dy,w,h){
  const m=c.getTransform();
  return {m,area:Math.abs(m.a*m.d-m.c*m.b)*w*h/size**2,
    point:(x,y)=>m.transformPoint({x:dx+w*x/size,y:dy+h*y/size})};
}
function role(img,args){
  if(args.length!==8 || !img.currentSrc)return null;
  if(img.currentSrc.endsWith("/actors/mara-joints.webp"))return args[0]===10 && args[1]===36?"hair":null;
  if(!img.currentSrc.endsWith("/gluttony/lower-hatch.webp"))return null;
  return ["eye",null,"bowl"][Math.round(args[0]/args[2])]??null;
}
function register(run,c,draw,img,args,key){
  const [sx,sy,sw,sh,dx,dy,w,h]=args,colour={hair:blue,eye:green,bowl:pink}[key];
  const part=key==="eye"?pupil:[0,0,sw,sh];
  const dyed=run.stock[key]??=stamp(draw,img,[sx,sy,sw,sh],colour,part);
  if(key==="eye")run.face=dyed.ink*stencil(c,sw,dx,dy,w,h).area;
  if(key==="hair")run.hair=true;
  if(key==="bowl"){
    const paper=stencil(c,sw,dx,dy,w,h);
    run.bowl={c,paper,args:[img,...args],lugs:[paper.point(27,158),paper.point(285,155)]};
    run.palms=[];
  }
  return draw.call(c,dyed.sheet,0,0,sw,sh,dx,dy,w,h);
}
function gripDistances(run,dpr){
  return skin.map((col,i)=>{
    const pin=run.bowl?.lugs[i];
    const hits=run.palms.filter(p=>p.col===col);
    return pin&&hits.length?Math.min(...hits.map(({point:p})=>Math.hypot(pin.x-p.x,pin.y-p.y)/dpr)):null;
  });
}
function clearance(hair,bowl,dpr){
  let gap=Infinity,shared=0;
  for(const [x,y] of hair){
    if(bowl.has(x))shared++;
    for(const [u,v] of bowl)gap=Math.min(gap,Math.hypot(x-u,Math.max(0,y-v)));
  }
  return {gap:Number.isFinite(gap)?gap/dpr:null,shared:shared/dpr};
}
function markedPixels(rgba,alpha,w){
  const hair=new Map(),clay=new Map();
  const fingers=[0,0];
  let face=0,seen=0,potential=0,covered=0;
  for(let n=0;n<rgba.length;n+=4){
    const x=(n/4)%w,y=Math.floor(n/4/w);
    if(alpha[n+3]>205){clay.set(x,y);potential++;}
    if(rgba[n+3]<205)continue;
    if(close(rgba,n,green))face++;
    if(close(rgba,n,pink))seen++;
    if(close(rgba,n,cyan))fingers[0]++;
    if(close(rgba,n,yellow))fingers[1]++;
    if(close(rgba,n,blue)){
      if(!hair.has(x))hair.set(x,y);
      if(alpha[n+3]>205)covered++;
    }
  }
  return {face,seen,potential,covered,hair,clay,fingers};
}
function pixels(run,source,draw){
  const dpr=source.width/960,w=Math.ceil(globalThis.paintedCamera.width*dpr),h=Math.ceil(208*dpr);
  const left=Math.floor((source.width-w)/2),top=Math.floor(222*dpr),c=canvas(w,h),mask=canvas(w,h);
  draw.call(c,source,left,top,w,h,0,0,w,h);
  if(run.bowl){
    const {m}=run.bowl.paper;
    mask.setTransform(m.a,m.b,m.c,m.d,m.e-left,m.f-top);draw.call(mask,...run.bowl.args);
  }
  const r=markedPixels(c.getImageData(0,0,w,h).data,mask.getImageData(0,0,w,h).data,w);
  return {face:run.face?r.face/run.face:0,bowl:r.potential?r.seen/r.potential:0,covered:r.covered,
    photo:r.potential,hair:r.hair.size,grip:gripDistances(run,dpr),
    fingers:r.fingers.map(n=>n/dpr**2),...clearance(r.hair,r.clay,dpr)};
}
function sampleWhen(shot,w){
  if(shot==="contact")return w.complete===1 && w.departure<.29;
  if(shot==="gone")return w.complete===1 && w.departure>=1;
  return true;
}
export async function hatchFrame(shot){
  const queue=globalThis.GPUQueue.prototype,pens=globalThis.CanvasRenderingContext2D.prototype;
  const draw=pens.drawImage,ellipse=pens.ellipse,copy=queue.copyExternalImageToTexture;
  const blank=()=>({face:0,bowl:null,palms:[],hair:false});
  const stock={};
  let run={stock,...blank()},measured=false;
  let timer;
  try{
    return await new Promise((resolve,reject)=>{
      timer=setTimeout(()=>reject(Error("No registered hatch exposure at "+shot+" "+JSON.stringify(globalThis.lowerWorkingState()))),14000);
      pens.drawImage=function(img,...args){
        const key=role(img,args);
        if(key && sampleWhen(shot,globalThis.lowerWorkingState()))return register(run,this,draw,img,args,key);
        return draw.call(this,img,...args);
      };
      pens.ellipse=function(x,y,...rest){
        const col=this.fillStyle,which=skin.indexOf(col);
        if(this===run.bowl?.c && which>=0){
          run.palms.push({col,point:this.getTransform().transformPoint({x,y})});
          this.fillStyle=thumbInk[which];
        }
        return ellipse.call(this,x,y,...rest);
      };
      queue.copyExternalImageToTexture=function(src,target,size){
        if(target.texture.label!=="Moving company and machinery")return copy.call(this,src,target,size);
        const expose=run,body=globalThis.lowerWorkingState();
        run={stock,...blank()};
        if(!expose.hair && !expose.face && !expose.bowl)return copy.call(this,src,target,size);
        if(!measured && expose.hair && sampleWhen(shot,body) && (shot==="gone" || (expose.face && expose.bowl))){
          measured=true;
          try{resolve({...pixels(expose,src.source,draw),body});}catch(error){reject(error);}
        }
        return undefined;
      };
    });
  }finally{clearTimeout(timer);pens.drawImage=draw;pens.ellipse=ellipse;queue.copyExternalImageToTexture=copy;}
}
