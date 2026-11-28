import { can,glow,lid,oval,stroke } from "./materials.js";
import { wick } from "../../engine/wicks.js";

function shelter(ctx,done){
  stroke(ctx,[[224,397],[225,326],[268,320],[272,395]],"#584b3c",3.4);
  stroke(ctx,[[218,327],[243,317],[278,318]],"#927a5c",5.5);
  stroke(ctx,[[242,338],[269,335]],"#a19476",1.2);
  for(const [x,drop] of [[253,2],[264,0]]){
    ctx.beginPath();ctx.moveTo(x-3,338+drop);ctx.lineTo(x+2,337+drop);
    ctx.lineTo(x+1,348+drop);ctx.quadraticCurveTo(x-6,352+drop,x-6,349+drop);
    ctx.lineTo(x-2,346+drop);ctx.closePath();ctx.fillStyle=done?"#b6ac8d":"#777668";ctx.fill();
  }
}
function passenger(ctx,x,y,loop,strap,buckled){
  ctx.beginPath();ctx.moveTo(x-18,y+8);ctx.quadraticCurveTo(x-2,y+16,x+16,y+2);
  ctx.lineTo(x+14,y+11);ctx.quadraticCurveTo(x-3,y+23,x-15,y+14);ctx.closePath();
  ctx.fillStyle="#796d59";ctx.fill();
  oval(ctx,x+9,y,4.8,5.7,"#ad9277");
  stroke(ctx,[[x+5,y-5],[x+10,y-6],[x+15,y-3]],"#5b5144",2.7);
  stroke(ctx,[[x+4,y+4],[x-3,y+8],[x-11,y+6]],"#746859",4.3);
  stroke(ctx,[[x-6,y+10],[x-10,y+15],[loop.x,loop.y]],"#554c43",3.6);
  stroke(ctx,[[loop.x-4,loop.y],[loop.x-1,loop.y+3],[loop.x+3,loop.y]],"#aea085",1.4);
  stroke(ctx,[[strap.x-5,strap.y+3],[strap.x,strap.y],[strap.x+6,strap.y+1]],buckled?"#d1b990":"#b59875",2.4);
}
export function emergency(ctx,r,p,center){
  const s=r.supper,[a,b]=s.people;
  const {x,y}=center;
  shelter(ctx,s.rescue>=1);
  if(s.served===1){
    can(ctx,x,y+11,.58,{cover:s.rescue<1,field:r.basins?.[4]});
    if(s.rescue>=1){glow(ctx,245,326,.7);wick(ctx,245,326,62,.65);lid(ctx,238,346);}
    return;
  }
  stroke(ctx,[[a.handX,a.handY],[x-9,y+12],[x+10,y+11],[b.handX,b.handY]],"#9e8e70",5);
  passenger(ctx,x,y,p[3],p[1],s.buckled);
}
