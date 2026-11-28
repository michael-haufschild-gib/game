import { oval,stroke } from "../../../cast/company/drawing.js";
import { performer } from "../../../engine/performers.js";
import { paper,polygon } from "./material.js";
function elbow(a,b,sign){
  const dx=b[0]-a[0],dy=b[1]-a[1],distance=Math.hypot(dx,dy)||1;
  const bend=Math.sqrt(Math.max(1,16.8**2-distance*distance*.25));
  return [(a[0]+b[0])*.5-sign*dy*bend/distance,(a[1]+b[1])*.5+sign*dx*bend/distance];
}
function arm(ctx,shoulder,palm,sign,cloth){
  const e=elbow(shoulder,palm,sign);
  stroke(ctx,[shoulder,e],cloth,5.3);stroke(ctx,[e,palm],"#a88665",3.5);
  oval(ctx,...palm,2.6,1.8,"#ceaf87");
}
function legs(ctx,p){
  for(const [i,heel] of p.soles.entries()){
    const hip=[i?1:-3,-26+p.dip],knee=elbow(hip,heel,i?1:-1);
    stroke(ctx,[hip,knee,heel],i?"#625345":"#403a32",4.1);
    stroke(ctx,[heel,[heel[0]+4.8,heel[1]+.5]],"#46382e",3.3);
  }
}
function costume(ctx,name,p){
  ctx.save();ctx.translate(p.lean,p.dip);
  arm(ctx,[-4,-47],p.far,-1,"#6e6249");
  if(!paper(ctx,name+"-coat",-10,-54,20,44)){
    polygon(ctx,[[-6,-54],[6,-52],[5,-39],[10,-17],[-10,-13],[-5,-37]],name==="dresser"?"#55604d":"#9a7d59","#b49672");
  }
  ctx.save();ctx.translate(-1,-53);ctx.rotate(p.head);
  if(!paper(ctx,name+"-head",-7.6,-14,15,17)){
    polygon(ctx,[[-6,-9],[-3,-14],[3,-13],[4,-9],[8,-7],[4,-5],[3,-1],[-3,0]],"#b99c79","#806951");
    stroke(ctx,[[-5,-7],[-6,-12],[1,-14],[3,-14]],name==="dresser"?"#9d5846":"#c0b49b",3.1);
  }
  ctx.restore();
  arm(ctx,[3,-48],p.hand,1,name==="dresser"?"#696443":"#a58e6b");ctx.restore();
}
export function worker(ctx,name,p,history=false){
  const draw=c=>{
    c.save();c.translate(p.x,p.y);c.scale(p.size*p.facing,p.size);
    oval(c,0,.4,8.4,1.2,"rgba(38,28,25,.41)");legs(c,p);costume(c,name,p);c.restore();
  };
  if(history)draw(ctx);else performer(ctx,p.x,p.y,p.size,draw);
}
