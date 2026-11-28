import { cast } from "../../../cast/company/puppet.js";
import { oval,stroke } from "../../../cast/company/drawing.js";
import { worker } from "./people.js";
import { beam,belt,paper,polygon,waterline } from "./material.js";
const clamp=x=>Math.max(0,Math.min(1,x));
function oldHands(ctx,s,far){
  const x=far?42:48;
  const actor=cast(x,42,.56,1),other=cast(x+45,41,.51,-1);
  actor.lean=1+s.sweep*2.4;actor.head=s.sweep*.29;
  actor.hand=[12+s.sweep*8,-30-s.sweep*4];actor.far=[8,-33];
  other.hand=[14+s.reel*3,-33];other.far=[11,-29];
  actor.soles=[[-6,-1],[6,-1]];other.soles=[[-7,-1],[4,-1]];
  worker(ctx,"dresser",actor,true);worker(ctx,"carpenter",other,true);
  if(far){
    oval(ctx,103,15,2.8,3.6,"#6f604f");
    polygon(ctx,[[100,19],[105,18],[108,28],[107,33],[98,32]],"#685d50","#90806b");
    stroke(ctx,[[102,29],[102,35],[99,37]],"#cdc5aa",2.2);
    stroke(ctx,[[104,34],[103,30],[100,32]],"#c4bba1",2.3);
  }else stroke(ctx,[[80,23],[88,28],[89,35],[86,42]],"#bfa488",2.8);
}
function aperture(ctx,s,far){
  const w=133,h=56;
  ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
  ctx.fillStyle="#625c52";ctx.fillRect(0,0,w,h);
  paper(ctx,"bay",-4,-13,144,73);
  ctx.fillStyle="rgba(42,37,36,.28)";ctx.fillRect(0,0,w,h);
  oldHands(ctx,s,far);
  const lip=40,water=lip+(far?s.far:s.near);
  if(!paper(ctx,"punt",3,29,130,20))polygon(ctx,[[2,29],[130,29],[120,49],[13,48]],"#855c49","#ab8f71");
  const hole=far?81:34;
  ctx.fillStyle="#292726";ctx.fillRect(hole,lip-3,8,3.2);
  stroke(ctx,[[hole-1,lip-3],[hole+8,lip-3]],"#b29a7f",.9);
  ctx.fillStyle="rgba(68,56,53,.83)";ctx.fillRect(0,water,w,h-water);
  for(let i=0;i<3;i++)waterline(ctx,8+i*26,water+i*.36,24+i*7);
  if(!far)waterline(ctx,29,water+.3,19);
  if(far){
    const grip=62+19.05*s.sweep;
    beam(ctx,[[50,25],[grip,25]],2.5);
    beam(ctx,[[grip,25],[grip,20]],2.1);
    polygon(ctx,[[78,-2],[87,-2],[87,9+s.blade*11],[78,9+s.blade*11]],"#3d3832","#8b8270");
    stroke(ctx,[[grip-5,24],[grip-1,24]],"#d2b77e",1.35);
  }
  ctx.restore();
}
function viewer(ctx,s,x,y,far,port){
  const floor=far?487:420;
  for(const dx of [7,110]){
    beam(ctx,[[x+dx,y+47],[x+dx-2,floor]],3.8);
    beam(ctx,[[x+dx-6,floor],[x+dx+4,floor]],2.8);
  }
  beam(ctx,[[x+8,y+54],[x+45,y+67],[x+104,y+52]],2.1);
  ctx.save();ctx.translate(x,y);ctx.scale(.88,.88);aperture(ctx,s,far);ctx.restore();
  beam(ctx,[[x-1,y+50],[x+118,y+50]],3.5);
  for(const dx of [-1,117])beam(ctx,[[x+dx,y-2],[x+dx,y+52]],3.1);
  const centre=far?x+78:x+34;
  belt(ctx,[[centre,y+52],[centre,y+58],[port.x,port.y]]);
  const seen=far?s.seen&2:s.seen&1;
  oval(ctx,port.x,port.y,6.4,3.7,"#4a4030");oval(ctx,port.x,port.y,4.6,2.7,seen?"#d3b37c":"#a38558");
  stroke(ctx,[[port.x-3,port.y+1],[port.x+2,port.y-1]],"#524734",1.25);
}
export function oldPicture(ctx,r,s,p){
  if(r.scene===47){viewer(ctx,s,6,345,true,p.get(2302));return;}
  viewer(ctx,s,731,302,false,p.get(2301));
  const a=p.get(2300),height=385;
  beam(ctx,[[715,393],[715,374],[796,374],[796,394]],4.3);
  belt(ctx,[[719,375],[724,382],[a.x,height],[797,378],[800,353]]);
  for(const n of [0,.46,1])stroke(ctx,[[725+n*65,374],[725+n*65,377+clamp(n)*2]],"#eee0b8",1.3);
  beam(ctx,[[a.x-5,a.y+1],[a.x+6,a.y-1]],3.1);
}
