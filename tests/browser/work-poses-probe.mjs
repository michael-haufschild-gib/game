import { drawActor } from "../../web/app/cast/company/mara.js";
import { loadActor } from "../../web/app/cast/company/mara-parts.js";
import { advanceGait } from "../../web/app/cast/company/gait/walking.js";

function painter(art){
  const paper=document.createElement("canvas");paper.width=410;paper.height=540;
  const ctx=paper.getContext("2d"),paint=ctx.drawImage;
  let limbs;
  ctx.drawImage=function(sheet,...args){
    if(sheet===art.sheet)measure(this,art,args,limbs);
    return paint.call(this,sheet,...args);
  };
  return (s,m)=>{
    limbs={palms:[],shoulders:[],hip:null};
    ctx.resetTransform();ctx.clearRect(0,0,paper.width,paper.height);
    const left=s.actorX-200;
    ctx.translate(-left,0);
    drawActor(ctx,s,m,art);
    const absolute=point=>[point.x+s.origin+left,point.y];
    return {palms:limbs.palms.map(absolute),shoulders:limbs.shoulders.map(absolute),hip:absolute(limbs.hip)};
  };
}
function measure(ctx,art,[sourceX,sourceY],limbs){
  const part=Object.entries(art.parts).find(([,piece])=>piece.box[0]===sourceX && piece.box[1]===sourceY);
  if(!part)return;
  const [name,p]=part,M=ctx.getTransform();
  if(name==="hand")limbs.palms.push(M.transformPoint(new DOMPoint(p.end[0]-p.pivot[0],p.end[1]-p.pivot[1])));
  if(name==="upper")limbs.shoulders.push(M.transformPoint(new DOMPoint(0,0)));
  if(name==="coat")limbs.hip=M.transformPoint(new DOMPoint(0,0));
}
function sample(states,paint){
  const m={moving:0,distance:0,sitting:0};
  return states.map(s=>{
    advanceGait(m,s);
    const {palms,shoulders,hip}=paint(s,m),a=s.action;
    const [[x,y],[nx,ny]]=palms;
    const [sx,sy]=shoulders[0];
    return {spread:Math.hypot(nx-x,ny-y),reach:Math.hypot(x-sx,y-sy),
      hit:a?Math.hypot(nx-a.handWorldX,ny-a.handY):0,
      shoulder:(sx-hip[0])*s.facing,far:[x,y],free:[nx,ny],mode:s.locomotion.mode};
  });
}
export async function paintedFrames(record){
  const ink=painter(await loadActor("mara"));
  return Object.fromEntries(Object.entries(record).map(([name,states])=>[name,sample(states,ink)]));
}
