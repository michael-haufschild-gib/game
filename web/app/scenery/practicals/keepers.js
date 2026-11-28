import { boxFrames,boxLives } from "./boxes.js";
import { castSheet,cut } from "../../cast/shades/paper.js";

const paper={
  mother:[11,12,432,496],son:[496,14,455,494],indigo:[992,135,539,311],
  board:[75,543,325,463],bobbin:[546,643,393,269],wrist:[1069,558,415,393],
};

// Each rectangle is [x, y, width, height] on the box's own canvas.
function picture(c,s,key,rect){
  cut(c,s,1536,paper[key],rect);
}
// The forearm strip spans the shoulder to the hand on the shutter's edge.
function arm(c,s,key,[sx,sy],[x,y],tall){
  const dx=x-sx,dy=y-sy;
  c.save();c.translate(sx,sy);c.rotate(Math.atan2(dy,dx));
  picture(c,s,key,[0,-tall*.60,Math.hypot(dx,dy),tall]);c.restore();
}
function occupant(c,s,id,p,w,h){
  const head=id===0?"mother":"son",hand=id===0?"indigo":"wrist";
  const at=w*(id===0?.22:.68)+(id===0?1:-1)*p.lean*w*.07;
  const top=h*(.38+p.lean*.10);
  c.save();c.translate(at,h);c.rotate((id===0?1:-1)*p.lean*.15);
  picture(c,s,head,[-w*.27,top-h,w*.54,h-top+1]);c.restore();
  const hinge=id===0?0:w;
  const edge=hinge+(id===0?1:-1)*w*p.cover;
  arm(c,s,hand,[at,h*.78],[edge,h*(.68-.20*p.lean)],h*.15);
}
function board(c,s,f,p){
  const left=f.hand>0?0:f.w*(1-p.cover);
  picture(c,s,"board",[left,0,f.w*p.cover,f.h]);
  if(p.spool)picture(c,s,"bobbin",[f.w*.44,f.h*.82,f.w*.32,f.h*.19]);
}
function box(c,s,room,id){
  const f=boxFrames[id],p=boxLives(room,id);
  c.save();c.transform(1,f.rise/f.w,0,1,f.x,f.y);
  c.beginPath();c.rect(0,0,f.w,f.h);c.clip();
  if(id!==1)occupant(c,s,id,p,f.w,f.h);
  board(c,s,f,p);
  c.restore();
}
export function keeperStock(scene){
  return scene===0?castSheet("the-box-keepers"):null;
}
export function curtainKeepers(c,room){
  const stock=room.boxKeepers;
  if(stock)for(let id=0;id<boxFrames.length;id++)box(c,stock,room,id);
}
