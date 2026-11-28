import { grain, linear, oval, path, rivet, stroke } from "../../../scenery/kit/material.js";
import { ironWheel, rope, timber } from "../../../scenery/kit/workshop.js";

const STONE=new Path2D("M-28-36 -23-40 20-41 27-37 25 18 18 24 -24 22Z");
const SLOT=new Path2D("M-3-32Q-1-35 3-32L3 7Q0 13-3 8Z");

export function pipe(ctx,points,diameter) {
  stroke(ctx,points,"#312e2b",diameter+2);
  stroke(ctx,points,"#71614f",diameter);
  stroke(ctx,points.map(([x,y])=>[x,y-diameter*.28]),"#9d8d70",.95);
}
export function liquid(ctx,points,rate,t,ink="#9ba99a") {
  if (rate<.016) return;
  ctx.save();ctx.globalAlpha=.48+Math.min(.36,rate*.3);
  stroke(ctx,points,ink,Math.min(5,.55+3.3*rate));
  ctx.setLineDash([2.8,11]);ctx.lineDashOffset=-t*(7+rate*17);
  stroke(ctx,points,"#d9cfa8",.7);ctx.restore();
}
export function glass(ctx,[x,y],level,marks,shade,texture) {
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle="#2e302d";ctx.fillRect(-7,-39,14,56);
  path(ctx,SLOT,"#353b36","#a7a083");
  const rise=Math.min(39,Math.max(0,level*23));
  ctx.fillStyle=shade;ctx.fillRect(-2.15,9-rise,4.2,rise);
  for(const m of marks)stroke(ctx,[[-6,9-23*m],[-2,9-23*m],[0,8-23*m]],"#d8c8a4",1.15);
  stroke(ctx,[[2.7,-30],[2,3]],"rgba(218,220,185,.66)",.75);
  for(const at of [-34,10])timber(ctx,[-6,at],[7,at],3.2,texture);
  ctx.restore();
}
function along(ctx,room,span,[y,rate,colour],t) {
  const a=Math.max(0,span[0]-room.origin),b=Math.min(960,span[1]-room.origin);
  if(a>=b)return;
  const points=rate<0?[[b,y],[a,y]]:[[a,y],[b,y]];
  pipe(ctx,points,4.8);
  liquid(ctx,points,Math.abs(rate),t,colour);
  for(let x=35;x<960;x+=120)if(x>=a && x<=b) {
    stroke(ctx,[[x,y-3.2],[x+1,y+3.1]],"#a29273",2.1);
  }
}
export function scrollRace(ctx,room,t) {
  const f=room.ashwood.flow;
  const at=(scene,x)=>scene*960+x;
  along(ctx,room,[at(42,192),at(43,705)],[427,f[1],"#b6b69f"],t);
  along(ctx,room,[at(43,635),at(44,117)],[433,f[2],"#9ba99a"],t);
  along(ctx,room,[at(43,785),at(45,743)],[439,f[3],"#c0b397"],t);
  along(ctx,room,[at(42,54),at(44,170)],[448,-(f[4]+f[5]),"#a7a996"],t);
  along(ctx,room,[at(44,170),at(45,795)],[448,-f[5],"#a7a996"],t);
}
export function headworks(ctx,s,t,texture) {
  ctx.save();ctx.translate(80,337);
  path(ctx,STONE,linear(ctx,[-28,-34],[23,20],[[0,"#83735b"],[.58,"#5c5548"],[1,"#3e423b"]]),"#9e876a");
  grain(ctx,STONE,texture);
  for(const y of [-28,-15,-2,11])stroke(ctx,[[-24,y],[-8,y+1],[5,y],[23,y-1]],"#4b463d",1.35);
  ctx.restore();
  glass(ctx,[80,327],s.water[0]/3,[],"#9aac9d",texture);
  const touch=400-54*s.head;
  pipe(ctx,[[54,448],[54,386],[65,370],[68,356]],4.3);
  ironWheel(ctx,60,373,t*Math.min(2,s.flow[6]));
  timber(ctx,[92,342],[93,405],5.2,texture);
  timber(ctx,[91,touch],[108,touch-3],5.5,texture);rivet(ctx,93,touch);
  pipe(ctx,[[102,352],[110,382],[134,395],[183,403],[192,427]],6);
  liquid(ctx,[[102,352],[109,382],[133,394],[183,403],[192,427]],s.flow[0],t);
  glass(ctx,[131,350],s.water[1]*1.5,[.7],"#a7b7a3",texture);
}
export function tongue(ctx,s,t,texture) {
  const x=665+82*s.divide;
  pipe(ctx,[[705,427],[653,413],[648,342],[705,333]],4.5);
  const left=[[705,334],[705,347],[687,362],[654,372],[636,386],[635,433]];
  const right=[[705,334],[706,347],[727,361],[755,370],[785,386],[785,439]];
  for(const points of [left,right])pipe(ctx,points,8);
  liquid(ctx,left,s.flow[2],t,"#9ba99a");liquid(ctx,right,s.flow[3],t,"#c0b397");
  timber(ctx,[659,375],[754,375],5.5,texture);
  for(const where of [.25,.5,.75]) {
    const n=665+where*82;stroke(ctx,[[n-1,375],[n,379]],"#ccad7c",1.4);
  }
  rope(ctx,[[x,376],[x,361],[705+(s.divide-.5)*26,347]],1.45);
  timber(ctx,[702,336],[705+(s.divide-.5)*30,352],6,texture);
  oval(ctx,x,376,7,4.2,"#a2815b");rivet(ctx,x,375);
  glass(ctx,[766,350],s.water[3],[.65,1.01,1.16],"#9ea88c",texture);
  glass(ctx,[778,350],s.water[4],[.54,.84,.95],"#c2b299",texture);
}
