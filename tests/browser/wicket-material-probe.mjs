import { dressResident } from "../../web/app/cast/company/resident-paper.js";
import { sleevePieces } from "../../web/app/cast/company/working-sleeves.js";
import { caller,clerk } from "../../web/app/circles/08-fraud/wicket/actors.js";
import { boards } from "../../web/app/circles/08-fraud/wicket/blocking.js";

const zoom=2,left=96,top=336;
function plate(){
  const canvas=document.createElement("canvas");canvas.width=410;canvas.height=190;
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
  ctx.setTransform(zoom,0,0,zoom,-left*zoom,-top*zoom);return ctx;
}
const pixels=c=>c.getImageData(0,0,c.canvas.width,c.canvas.height).data;
function stage(m,x,y){
  const pt=m.transformPoint({x,y});return [pt.x/zoom+left,pt.y/zoom+top];
}
function feature(image,sx,sy){
  const url=image.src??"";
  if(url.endsWith("/working-shoes.webp"))return "shoes";
  if(!url||url.endsWith("/working-sleeves.webp"))return "sleeves";
  if((sx===796&&sy===19)||(sx===1398&&sy===7))return "face";
  return "";
}
function pin(ctx,args,key,seen){
  const [img,sx,sy,sw,sh,x,y,w,h]=args,m=ctx.getTransform();
  if(key==="face"){
    const eye=sx===796?[1055,153]:[1637,127];
    seen.eye=stage(m,x+w*(eye[0]-sx)/sw,y+h*(eye[1]-sy)/sh);
    return;
  }
  const src=sy*1536/img.width;
  if(key==="shoes"&&src>810)seen.heels.push(stage(m,0,0));
  if(key!=="sleeves")return;
  const dye=Math.floor(sx*4/img.width),palm=sleevePieces[dye][2];
  if(Math.abs(src-palm[1])>.1)return;
  const touch=stage(m,palm[6]-palm[4],palm[7]-palm[5]);
  if(img.src)seen.active=touch;
  else seen.pocket=touch;
}
function print(room,painter,leaveOut){
  const ctx=plate(),mask=plate(),seen={heels:[]},draw=ctx.drawImage.bind(ctx),fill=ctx.fill.bind(ctx);
  ctx.drawImage=(...args)=>{
    const key=feature(...args.slice(0,3));
    if(key)pin(ctx,args,key,seen);
    if(!key||key!==leaveOut)draw(...args);
  };
  ctx.fill=(...args)=>{
    if(ctx.fillStyle==="#a99c80"&&args[0]instanceof Path2D){
      mask.setTransform(ctx.getTransform());mask.fill(args[0]);
    }
    fill(...args);
  };
  painter(ctx,room);return {ink:pixels(ctx),paper:pixels(mask),seen,width:ctx.canvas.width};
}
function visible(a,b){
  let count=0;
  for(let i=0;i<a.length;i+=4){
    const colour=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);
    if(colour>52 || Math.abs(a[i+3]-b[i+3])>30)count++;
  }
  return count;
}
function subject(room,at,actor,printout){
  const {ink,seen}=printout;
  const result=Object.fromEntries(["face","sleeves","shoes"].map(key=>[key,visible(ink,print(room,actor,key).ink)]));
  return {...result,boots:seen.heels.length,heel:Math.max(...seen.heels.map(([x,y])=>Math.abs(y-boards(room,x)))),
    contact:Math.hypot(seen.active[0]-at.x,seen.active[1]-at.y)};
}
function custody({paper,seen,width}){
  let scrap=0,eyeClear=Infinity,fold=Infinity,originalGap=Infinity;
  for(let px=0;px<paper.length/4;px++){
    if(paper[4*px+3]<=100)continue;
    const x=left+(px%width+.5)/zoom,y=top+(Math.floor(px/width)+.5)/zoom;
    const gap=pin=>Math.hypot(pin[0]-x,pin[1]-y);
    scrap++;eyeClear=Math.min(eyeClear,gap(seen.eye));fold=Math.min(fold,gap(seen.active));
    originalGap=Math.min(originalGap,gap(seen.pocket));
  }
  return {scrap,eyeClear,fold,originalGap};
}
export async function impression(room){
  await Promise.all([dressResident("girl"),dressResident("clerk")]);
  const girl=print(room,caller),man=print(room,clerk);
  const fitting=k=>room.props.find(p=>p.kind===k);
  return {girl:subject(room,fitting(1416),caller,girl),clerk:subject(room,fitting(1415),clerk,man),...custody(girl)};
}
