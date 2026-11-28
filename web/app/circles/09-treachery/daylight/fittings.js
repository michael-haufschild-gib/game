import { oval,rivet,stroke } from "../../../scenery/kit/material.js";

export function hatch(ctx,p,inside){
  ctx.save();ctx.translate(p.x,p.y);
  const grad=ctx.createLinearGradient(-18,0,15,0);
  grad.addColorStop(0,"#222123");grad.addColorStop(.32,"#514640");grad.addColorStop(1,"#272726");
  ctx.fillStyle=grad;ctx.fillRect(-17,-30,34,82);
  stroke(ctx,[[-18,51],[-18,-31],[-9,-38],[17,-32],[18,51]],"#8b7861",2.1);
  for(const y of [-18,22]){
    stroke(ctx,[[-16,y],[0,y+1],[7,y+2]],"#2e2b28",5);
    rivet(ctx,-13,y,1.8);rivet(ctx,3,y+1,1.3);
  }
  stroke(ctx,[[-8,2],[6,inside?-6:-2]],"#ccaa7d",3.1);rivet(ctx,-9,2,2.7);
  for(let i=0;i<3;i++)stroke(ctx,[[-15+i*4,49-i*3],[4+i*3,49-i*3]],"#94816c",.8);
  ctx.restore();
}
export function tow(ctx,p,caught){
  stroke(ctx,[[374,403],[516,403]],"#232426",4.5);
  stroke(ctx,[[374,401],[516,401]],"#958e7c",1);
  stroke(ctx,[[p.x,403],[p.x,348],[526,348],[546,300]],"#84745d",1.5);
  for(const at of [[p.x,348],[526,348]]){oval(ctx,...at,5,5,"#383330");rivet(ctx,...at,2);}
  for(let i=0;i<3;i++)stroke(ctx,[[478+i*2,399],[478+i*2,406]],caught?"#b6a17e":"#9b5044",1.7);
  stroke(ctx,[[p.x-10,p.y],[p.x+11,p.y]],"#3a302b",6.5);
  stroke(ctx,[[p.x-8,p.y-1.6],[p.x+8,p.y-1.6]],"#b9a07a",1.6);
}
export function paperEdge(points){return points.map(([x,y],i)=>[x-1.1*i/8,y-8+2*i/8]);}
function form(ctx,points){
  ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.fill();
}
export function dryingHook(ctx){
  stroke(ctx,[[8,62],[7,5],[2,6],[-2,3],[0,-3]],"#574d43",4);
  stroke(ctx,[[7,5],[2,5],[-1,3],[0,-2]],"#c7af88",1.4);
}
export function drying(ctx,s,hook){
  stroke(ctx,[[537,460],[537,379],[546,371]],"#302f2f",6);
  stroke(ctx,[[539,455],[539,379],[550,376]],"#9c8b70",1.5);
  const tilt=s.comb?0:-8;
  for(let t=0;t<4;t++)stroke(ctx,[[539+t*3,378],[542+t*3+tilt,391]],"#ac9470",1.6);
  ctx.save();ctx.translate(hook.x,hook.y);dryingHook(ctx);ctx.restore();
  if(s.cold)return;
  const points=s.points,upper=paperEdge(points);
  ctx.fillStyle=s.wet>.6?"#947d71":"#c4ab96";form(ctx,[...points,...upper.slice().reverse()]);
  stroke(ctx,upper,"#d5b99d",1.2);stroke(ctx,points,"#5d4742",1.2);
  for(const i of [2,3,4,7]){const [x,y]=points[i];stroke(ctx,[[x-1,y-5],[x+1,y-1]],"#79594f",1.1);}
}
