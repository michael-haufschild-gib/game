import { latchOutline, hornOutline } from "./outlines.js";
import { basinLine,paintSurface } from "../../../effects/water/vessel.js";
import { cast, drawPuppet } from "../../../cast/company/puppet.js";
import { worker } from "../../../cast/ensemble/cast.js";
import { wrist } from "../../../cast/ensemble/movement.js";
import { grain, oval, path, rivet } from "../../../scenery/kit/material.js";
import { ironWheel, rope, timber } from "../../../scenery/kit/workshop.js";
import { glass, liquid, pipe } from "./conduits.js";
import { longHem, punt, twigs } from "./cargo.js";

const TOOTH=new Path2D(latchOutline.svg);
const HITCH=new Path2D(hornOutline.svg);

function catchAt(ctx,x,y,engaged,texture) {
  ctx.save();ctx.translate(x,y);ctx.rotate(engaged?-.18:.40);
  path(ctx,TOOTH,engaged?"#b18f63":"#7d6953","#d3bb90");grain(ctx,TOOTH,texture);
  rivet(ctx,-2,0);ctx.restore();
}
function crew(ctx,room,branch,eye) {
  const nursery=branch===1;
  const role=nursery?"nella":"orso";
  const p=worker(room,role,nursery?223:779,.96,-1);
  const engaged=Boolean(room.ashwood.hands&branch);
  if(engaged){p.head+=.06;p.lean+=1.3;}
  drawPuppet(ctx,role,p);
  const palm=wrist(p,true);
  const catchX=nursery?204:757,catchY=nursery?370:372;
  rope(ctx,[[palm.x,palm.y],[(palm.x+catchX)/2,(palm.y+catchY)/2+(engaged?3:7)],
    [catchX,catchY],[eye.x,eye.y]],1.4);
}
function vatWater(ctx,x,top,level,basins){
  if(level>0)paintSurface(ctx,basinLine(x-44,x+44,top,basins?.[4]),409,"#3e433e","#a6ad93");
}
function bed(ctx,room,who,t,texture) {
  const s=room.ashwood,nursery=who===1;
  const x=nursery?169:795,level=s.water[who+2];
  const top=409-level*32;
  const eye={x:nursery?203:759,y:top-(nursery?13:15)};
  const work=nursery?370:372;
  vatWater(ctx,x,top,level,room.basins);
  for(const side of [-43,43])timber(ctx,[x+side,353],[x+side,430],4.2,texture);
  pipe(ctx,[[x-52,nursery?433:439],[x-53,372],[x-46,365],[x-34,365]],3.5);
  pipe(ctx,[[x,430],[x+1,448]],4.1);
  liquid(ctx,[[x-34,365],[x-32,370],[x-28,Math.max(372,top)]],s.flow[who+1],t);
  if(s.passenger!==who){
    punt(ctx,x,top-3,who,texture);
    crew(ctx,room,who,eye);
  }
  timber(ctx,[eye.x,top],[eye.x,eye.y],3.3,texture);
  oval(ctx,eye.x,eye.y,3.7,2.5,"#c7b088");oval(ctx,eye.x,eye.y,.9,1.15,"#423b30");
  catchAt(ctx,nursery?204:757,work,Boolean(s.hands&who),texture);
  const marks=nursery?[.65,1.01,1.16]:[.54,.84,.95];
  glass(ctx,[nursery?130:805,350],level,marks,nursery?"#9cac8d":"#c3b29b",texture);
}
export function nursery(ctx,room,t,texture) {
  twigs(ctx,104,414,texture);
  bed(ctx,room,1,t,texture);
}
export function fullery(ctx,room,t,texture) {
  const rate=room.ashwood.flow[5];
  for(const x of [815,836]) {
    timber(ctx,[x,362],[x-2,409],4.4,texture);
    ironWheel(ctx,x,378,t*rate*2.4);
  }
  longHem(ctx,835,392,texture);
  bed(ctx,room,2,t,texture);
}
export function lock(ctx,room,texture) {
  const s=room.ashwood;
  for(const [x,branch] of [[147,1],[161,2]]) {
    const level=s.water[branch+2],y=390-24*level;
    glass(ctx,[x,350],level,branch===1?[.32,.55,1.16]:[.26,.46,.95],branch===1?"#a5b393":"#c4b69d",texture);
    pipe(ctx,[[x,363],[x,395],[x+6,410]],3.4);
    rope(ctx,[[x,y],[x,320],[194,320],[213+(branch===1?-7:7),348]],1.4);
    oval(ctx,x,y,4.8,3.1,"#ad9470");
  }
  timber(ctx,[192,404],[193,321],6,texture);
  ironWheel(ctx,193,320,s.water[3]-s.water[4]);
  timber(ctx,[201,344],[226,350+9*(s.water[4]-s.water[3])],5.2,texture);
  ctx.save();ctx.translate(258,344);path(ctx,HITCH,"#76654e","#d2b994");ctx.restore();
  const bight=room.props.find(p=>p.kind===1104);
  const x=bight?.x??225,y=bight?.y??359;
  rope(ctx,[[x,y],[x+3,y+6],[x-3,y+7],[x-5,y+4],[x+1,y+1],[237,354],[251,347]],1.6);
  if(s.blocked){
    for(const x of [908,946])timber(ctx,[x,424],[x,397],4.6,texture);
    rope(ctx,[[908,402],[925,408],[946,400]],2.0);
  }
}
export function passage(ctx,room,texture) {
  const s=room.ashwood,who=s.passenger;
  if(!who || s.travel>=1 || room.scene===49)return;
  const x=s.boat-room.origin;
  if(x< -43 || x>1003)return;
  const y=411-32*s.water[who+2]+Math.min(1,s.travel*12)*8;
  punt(ctx,x,y,who,texture);
  const p=cast(x+12,y-6,.8,1);
  p.lean=1.5;p.head=.10;p.stance=1.45;p.hand=[12,-29];
  drawPuppet(ctx,who===1?"nella":"orso",p);
}
