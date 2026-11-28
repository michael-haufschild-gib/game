import { oval,stroke } from "../../../cast/company/drawing.js";
import { beam,belt,paper,polygon } from "./material.js";
import { oldPicture } from "./history.js";
import { workers,returns } from "./crew.js";
function shore(ctx){
  ctx.save();ctx.beginPath();ctx.moveTo(836,415);ctx.lineTo(850,410);ctx.lineTo(873,414);ctx.lineTo(911,426);
  ctx.lineTo(955,426);ctx.lineTo(980,409);ctx.lineTo(1013,404);ctx.lineTo(1105,404);ctx.lineTo(1166,400);
  ctx.lineTo(1198,405);ctx.lineTo(1239,421);ctx.lineTo(1150,489);ctx.lineTo(925,489);ctx.lineTo(837,423);ctx.closePath();ctx.clip();
  const wash=ctx.createLinearGradient(0,290,0,489);wash.addColorStop(0,"#3c3532");wash.addColorStop(.7,"#604d42");wash.addColorStop(1,"#302c2a");
  ctx.fillStyle=wash;ctx.fillRect(710,292,534,201);
  paper(ctx,"bay",708,283,538,209);
  ctx.fillStyle="rgba(49,30,25,.54)";ctx.fillRect(710,292,534,201);
  ctx.restore();
  beam(ctx,[[714,416],[837,422],[926,487],[1150,487],[1239,423]],4.2);
  for(const v of [0,.28,.56,.83])beam(ctx,[[850+v*75,430+v*58],[916+v*61,428+v*63]],1.2);
}
function purchase(ctx,s,p){
  const stirrup=p.get(2303),toe=p.get(2304),angle=s.lift;
  const y=453-angle*45;
  polygon(ctx,[[37,387],[81,387],[81,y],[37,y]],"#544d43","#ab9473");
  for(const x of [44,56,68,78])stroke(ctx,[[x,389],[x,y-1]],"#766e5e",1.25);
  beam(ctx,[[33,385],[81,385]],4.2);
  belt(ctx,[[stirrup.x,stirrup.y],[56,394],[76,387],[73,y]]);
  beam(ctx,[[toe.x-5,toe.y],[toe.x-4,toe.y-3],[toe.x+5,toe.y-3]],1.9);
  belt(ctx,[[stirrup.x-4,stirrup.y-7],[stirrup.x-6,stirrup.y+2],[stirrup.x+3,stirrup.y+4],[stirrup.x+5,stirrup.y-6]]);
}
function box(ctx,s,p){
  const a=s.turn*Math.PI/2,w=61*Math.cos(a)+21*Math.sin(a),x=121;
  if(!paper(ctx,"chest",x-w/2,426-7*s.turn,w,24))polygon(ctx,[[x-w/2,428],[x+w/2,428],[x+w/2,449],[x-w/2,448]],"#665744","#b69772");
  const lid=p.get(2309),carried=lid.state===1;
  if(!s.lid && !carried)paper(ctx,"lid",x-w/2-1,422-7*s.turn,w+2,7);
  const sliding=p.get(2305),tail=p.get(2306);
  const radius=32+37*s.handle;
  const rim=[x+.72*(radius*Math.cos(a)-13*Math.sin(a)),433+.265*(radius*Math.sin(a)+13*Math.cos(a))];
  beam(ctx,[[132,446.25],[169,446.25],[171,451]],3.4);
  stroke(ctx,[[146,445],[155,445]],s.bruised?"#deba86":"#a68b68",1.25);
  beam(ctx,[[x,433],rim],2.7);
  belt(ctx,[[sliding.x,sliding.y],[sliding.x+5,440],rim]);
  beam(ctx,[[sliding.x-4,sliding.y],[sliding.x+4,sliding.y]],2.5);
  belt(ctx,[[tail.x,tail.y],[75,464],[88,450],[x,445-5*s.turn]]);
  beam(ctx,[[tail.x-5,tail.y+1],[tail.x+4,tail.y-1]],3);
  if(s.bruised)stroke(ctx,[[rim[0]-2,rim[1]-1],rim],"#edc595",1.5);
}
function leaf(ctx,s,p){
  const lid=p.get(2309);
  for(const k of [2312,2313]){
    const a=p.get(k);beam(ctx,[[a.x-6,a.y+17],[a.x-4,a.y+1],[a.x+5,a.y+1]],3.2);
    stroke(ctx,[[a.x-4,a.y+.3],[a.x+5,a.y+.3]],"#d0b38a",1.25);
  }
  if(s.lid || lid.state===1){
    ctx.save();ctx.translate(lid.x,lid.y);ctx.rotate(lid.angle);
    if(!paper(ctx,"lid",-35,-5,70,7))beam(ctx,[[-35,0],[35,0]],4);
    ctx.restore();
  }
  const pin=p.get(2307),beltEye=p.get(2308);
  if(beltEye.visible){oval(ctx,beltEye.x,beltEye.y,3.7,2.8,"#ab966b");oval(ctx,beltEye.x,beltEye.y,2.1,1.5,"#483d32");}
  if(pin.visible)beam(ctx,[[pin.x-4,pin.y+2],[pin.x+4,pin.y-2]],1.7);
}
export function paintCurtainCall(ctx,r){
  const s=r.curtaincall;if(!s || !r.started)return;
  if(r.scene===48){returns(ctx,r,s);return;}
  const props=new Map(r.props.filter(p=>p.kind>=2300&&p.kind<2400).map(p=>[p.kind,p]));
  ctx.save();ctx.beginPath();ctx.rect(0,0,960,540);ctx.clip();
  ctx.save();if(r.scene===47)ctx.translate(-960,0);shore(ctx);ctx.restore();
  oldPicture(ctx,r,s,props);
  if(r.scene===47){purchase(ctx,s,props);box(ctx,s,props);leaf(ctx,s,props);workers(ctx,s,r.reducedMotion?0:r.time,props);}
  ctx.restore();
}
