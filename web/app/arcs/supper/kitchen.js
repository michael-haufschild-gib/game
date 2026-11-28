import { can, glow, lid, linear, oval, slab, spoon, stroke } from "./materials.js";
import { wick } from "../../engine/wicks.js";
import { potBundle,boilingBatch } from "./parcel.js";
import { kneading,pin } from "./kneading.js";
import { workers } from "./people.js";

function jug(ctx,p){
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate((p.x-66)/72);
  ctx.beginPath();ctx.moveTo(-6,-12);ctx.lineTo(-2,-12);ctx.lineTo(0,-9);ctx.lineTo(4,-11);
  ctx.quadraticCurveTo(11,-2,8,6);ctx.quadraticCurveTo(3,10,-5,7);
  ctx.quadraticCurveTo(-10,0,-5,-8);ctx.closePath();
  ctx.fillStyle=linear(ctx,[-8,0],[10,0],[[0,"#48606a"],[.5,"#a6b7ab"],[1,"#435967"]]);ctx.fill();
  stroke(ctx,[[5,-7],[12,-6],[13,-1],[8,1]],"#879a96",2);
  stroke(ctx,[[-5,0],[-1,1],[4,0]],"#d6c5a1",1);ctx.restore();
}
function bread(ctx,p,s){
  slab(ctx,55,255,372,414);
  kneading(ctx,p[2],s);
  stroke(ctx,[[111,360],[122,364],[133,365],[p[1].x,p[1].y]],"#c2b69b",3);
  jug(ctx,p[0]);
  pin(ctx,p[2]);
}
function hearth(ctx,p,s,r){
  workers(ctx,r);
  slab(ctx,102,210,387,414);
  ctx.fillStyle="#4b3e36";ctx.fillRect(128,364,62,24);
  const fire=p[0],pot=p[2],t=r.reducedMotion?0:r.time;
  ctx.fillStyle="#251f1b";ctx.fillRect(137,369,43,12);
  glow(ctx,159,375,.3+s.heat*.5);wick(ctx,159,373,54,.35+.5*s.heat);
  for(let i=0;i<7;i++)oval(ctx,140+5*i,377-Math.sin(t*1.3+i)*s.heat,2.1,1+s.heat,"#c28648");
  stroke(ctx,[[99,394],[173,394]],"#7e674e",2);
  oval(ctx,fire.x,fire.y,4.5,3.4,"#b79464");
  can(ctx,pot.x,pot.y+17,.73,{field:r.basins?.[4]});
  if(s.kettle)boilingBatch(ctx,pot,s);
  for(let i=0;i<3;i++){
    const x=150+i*7;
    stroke(ctx,[[x,345],[x-1,340],[x+Math.sin(t*.8+i)*3,334],[x+2,329]],"rgba(215,200,171,"+(s.heat*.36)+")",1.3);
  }
  spoon(ctx,p[1].x,p[1].y,s.spoon);
  if(p[5].state===1)potBundle(ctx,p[5],pot);
  for(const [i,person] of s.people.entries()){
    const y=person.handY;
    oval(ctx,person.handX,y+1.2,7,2.9,"#7d8981");
    oval(ctx,person.handX,y-.4,6.1,1.7,s.tasted&(1<<i)?"#b99c72":"#929f92");
    stroke(ctx,[[person.handX+3,y-1],[person.handX+1.5,y+1]],"#48423b",1);
  }
}
function vat(ctx,p,r){
  const s=r.supper;
  slab(ctx,72,252,366,395);
  const split=p[0];
  stroke(ctx,[[81,301],[156,288],[230,302]],"#655344",4.4);
  stroke(ctx,[[99,332],[102,313],[split.x,split.y],[218,313],[218,335]],"#92785b",2);
  oval(ctx,split.x,split.y,5.3,3.6,"#c3a87c");
  can(ctx,100,362,s.copper,{cover:s.lid && p[1].state!==1,field:r.basins?.[4]});
  can(ctx,217,365,s.jar,{jar:true,field:r.basins?.[5]});
  if(!s.lid || p[1].state===1)lid(ctx,p[1].x,p[1].y);
}
export function kitchen(ctx,r,p){
  if(r.scene===15)bread(ctx,p,r.supper);
  if(r.scene===17)hearth(ctx,p,r.supper,r);
  if(r.scene===19)vat(ctx,p,r);
}
