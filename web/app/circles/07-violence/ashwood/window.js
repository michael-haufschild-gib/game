import { shelterWindow,splintAtWindow } from "../truckle/window.js";
import { paneOutline } from "./outlines.js";
import { cast, drawPuppet } from "../../../cast/company/puppet.js";
import { grain, path, stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { longHem, punt, twigs } from "./cargo.js";

const LIGHT=new Path2D(paneOutline.svg);
function bank(ctx,who,t,texture,shelter) {
  const x=215,y=356;
  const p=cast(x,y,.61,-1);
  const reach=.5+.5*Math.sin(t*.65);
  p.hand=[7+reach*7,-36+reach*9];p.lean=reach*1.5;p.head=.13;
  if(who===1){
    twigs(ctx,x-16,y-1,texture);
    for(let i=0;i<5;i++)stroke(ctx,[[x-39+i*4,y-3],[x-40+i*3,y-39],[x-30+i*3,y-50],[x-16+i*3,y-51]],"#9b956c",1.25);
  }else{
    timber(ctx,[x-47,y-8],[x-10,y-7],4.4,texture);
    if(shelter?.invited)turnTheHem(ctx,p,texture,shelter,reach);
    else{
      stroke(ctx,[[x-37,y-9],[x-33,y-15],[x-18,y-16]],"#977958",3);
      longHem(ctx,x-21,y-13,texture);
    }
  }
  drawPuppet(ctx,who===1?"nella":"orso",p);
}
function turnTheHem(ctx,p,texture,shelter,reach){
  const toe=splintAtWindow(shelter),u=toe?.reach??0;
  const x=179+((toe?.x??179)-179)*u,y=347+((toe?.y??347)-351)*u;
  p.x=207+(x+13-207)*u;p.dip=7+10*u;p.head=.24;
  p.hand=[(p.x-x)/p.size-p.lean,(y-p.y)/p.size-p.dip-3+reach];
  ctx.save();ctx.translate(x,y);ctx.scale(.66,.68);
  longHem(ctx,0,0,texture);ctx.restore();
}
export function quay(ctx,room,t,texture) {
  const s=room.ashwood;
  path(ctx,LIGHT,"#887d69","#ac997c");grain(ctx,LIGHT,texture);
  ctx.save();ctx.clip(LIGHT);
  ctx.fillStyle="#706e61";ctx.fillRect(140,347,116,36);
  timber(ctx,[141,355],[252,349],5.3,texture);
  stroke(ctx,[[139,369],[182,366],[257,358]],"#aaa58b",1.2);
  shelterWindow(ctx,room);
  if(s.passenger){
    const distance=Math.max(0,49*960+195-s.boat);
    if(distance<.1) bank(ctx,s.passenger,t,texture,room.truckle);
    else if(distance<450) {
      const x=199-distance*.19;
      ctx.save();ctx.translate(x,361);ctx.scale(.63,.63);
      punt(ctx,0,0,s.passenger,texture);
      drawPuppet(ctx,s.passenger===1?"nella":"orso",cast(12,-4,.84,1));
      ctx.restore();
    }
  }
  ctx.restore();
  for(const x of [142,250])timber(ctx,[x,311],[x+1,378],6.3,texture);
  timber(ctx,[138,376],[254,376],8,texture);
  timber(ctx,[147,305],[248,305],3.1,texture);
  stroke(ctx,[[197,354],[199,356],[196,360]],"#dbc49b",2.1);
}
