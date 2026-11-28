import { oval, stroke } from "../../../cast/company/drawing.js";
import { rivet } from "../../../scenery/kit/material.js";

const hinge=870, length=186, sill=359;
const line=(c,a,b,color,width)=>stroke(c,[a,b],color,width);

function safetyNet(ctx){
  const top=x=>436+14*(x<=960?(x-870)/90:(1056-x)/96);
  const mesh=(x,d)=>[x,top(x)+d];
  for(let x=hinge;x<hinge+length;x+=11){
    const end=Math.min(x+11,hinge+length);
    line(ctx,mesh(x,0),mesh(end,12),"#996b50",.8);
    line(ctx,mesh(x,12),mesh(end,0),"#635449",1.2);
    line(ctx,mesh(x,13),mesh(end,13),"#514337",1);
    line(ctx,mesh(x,0),mesh(end,0),"#c39772",1.8);
  }
  for(const x of [hinge,hinge+length])rivet(ctx,x,436,3.3);
}
function boards(ctx,tip,top){
  ctx.save();ctx.translate(hinge,sill);
  ctx.rotate(Math.atan2(top-sill,tip-hinge));
  ctx.fillStyle="#2a2223";ctx.fillRect(0,0,length,8);
  for(let x=0;x<length;x+=12){
    const len=Math.min(10,length-x);
    ctx.fillStyle=x%24?"#84654e":"#745b4b";ctx.fillRect(x,0,len,5.8);
    line(ctx,[x+1,.5],[x+len-1,.9],"#c3a078",1.2);
    line(ctx,[x+3,3],[x+len-2,3.9],"#503b34",.7);
  }
  for(const x of [4,51,95,141,181]){
    line(ctx,[x,2],[x-3,-35],"#6b4e3b",2.5);
    rivet(ctx,x,4,1.4);
  }
  stroke(ctx,[[1,-36],[48,-33],[92,-35],[138,-32],[179,-36]],"#b89972",1.8);
  oval(ctx,0,3,5,5,"#282329");rivet(ctx,0,3,3);
  ctx.restore();
}
function canopy(ctx,reef,tip,top){
  const left=819, pole=868;
  const full=1-reef;
  const bottom=222+70*full;
  const bow=5+18*full;
  stroke(ctx,[[left,359],[left-3,209],[pole,205]],"#3d3330",5);
  stroke(ctx,[[left-3,210],[pole,206]],"#b49772",1.2);
  const cloth=new Path2D();
  cloth.moveTo(left-2,210);cloth.lineTo(pole,206);
  cloth.quadraticCurveTo(pole-bow,245,pole-7-17*full,bottom-4);
  cloth.quadraticCurveTo(left+13,bottom+3,left-5-14*full,bottom);
  cloth.quadraticCurveTo(left-bow,247,left-2,210);
  const tint=ctx.createLinearGradient(left-12,210,pole,bottom);
  tint.addColorStop(0,"#724c45");tint.addColorStop(.43,"#b38769");tint.addColorStop(.68,"#986c54");tint.addColorStop(1,"#4a3835");
  ctx.fillStyle=tint;ctx.fill(cloth);
  ctx.save();ctx.clip(cloth);
  for(let x=left-35;x<pole+10;x+=7){
    stroke(ctx,[[x+17,205],[x+8,237],[x,bottom]],"#c39876",.7);
  }
  for(let y=bottom-6;y>=bottom-14;y-=4)line(ctx,[left-27,y],[pole,y-4],"#65423c",1.5);
  ctx.restore();
  stroke(ctx,[[pole-7-17*full,bottom-4],[870,215],[tip,top-4]],"#ad886a",1.2);
  rivet(ctx,870,215,4.3);
}
function shutters(ctx,reef){
  ctx.fillStyle="#342b2a";ctx.fillRect(1059,227,31,37);
  stroke(ctx,[[1058,265],[1058,226],[1091,226],[1091,265],[1058,265]],"#a48166",2);
  for(let y=230;y<263;y+=7){
    ctx.fillStyle="#815e4c";ctx.fillRect(1060,y,29,1.3+5*reef);
    line(ctx,[1060,y],[1089,y+1.4*reef],"#b18f6c",.8);
  }
  stroke(ctx,[[1082,263],[1082,271],[1072,279],[1072,282+61*reef]],"#87745f",1.2);
}
function streamers(ctx,reef){
  for(const [x,y] of [[820,237],[1059,259]]){
    const draft=(1-.66*reef);
    stroke(ctx,[[x,y],[x-12*draft,y+2],[x-28*draft,y+10+12*reef],[x-38*draft,y+5+27*reef]],"#bb8474",3.8);
    line(ctx,[x-2,y],[x-9*draft,y+2],"#ccaa83",.9);
  }
}
export function gangway(ctx,s){
  const offset=s.scene===10?0:960;
  const w=s.windwalk;
  ctx.save();
  ctx.beginPath();ctx.rect(0,0,960,540);ctx.clip();
  ctx.translate(-offset,0);
  safetyNet(ctx);
  canopy(ctx,w.reef,w.tipX+offset,w.tipY);
  stroke(ctx,[[849,293],[845,310],[848,317],[855,317],[858,310],[856,294]],"#b3926e",1.8);
  shutters(ctx,w.reef);
  boards(ctx,w.tipX+offset,w.tipY);
  streamers(ctx,w.reef);
  ctx.restore();
}
