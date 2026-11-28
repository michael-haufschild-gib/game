import { limb,oval,stroke } from "../../company/drawing.js";
import { polygon } from "./hands.js";

const dyes={
  widow:["#534440","#957261","#482e2d","bonnet"], uncle:["#514a3c","#967e61","#514334","cap"],
  passenger:["#685653","#c2a783","#544845","wig"], subscriber:["#414750","#bda78c","#514a48","wig"],
  polish:["#685340","#ad8661","#483c35","cap"], washer:["#734d42","#b18b68","#4e4442","tie"],
  caulker:["#4c5653","#9f8c6b","#513d33","cap"], boy:["#785348","#bd8c65","#5a4633","hair"],
  elder:["#5a4d5d","#a99488","#56474a","bonnet"], neighbor:["#65715c","#b8aa7e","#594a40","tie"],
  stall:["#7e5942","#c5986c","#694536","tie"], runner:["#51564c","#9a9375","#594334","cap"],
};

function knee(hip,foot,bend) {
  const dx=foot[0]-hip[0],dy=foot[1]-hip[1],d=Math.max(.001,Math.hypot(dx,dy));
  const push=Math.sqrt(Math.max(0,14.3**2-d*d/4));
  return [(hip[0]+foot[0])/2+dy/d*push*bend,(hip[1]+foot[1])/2-dx/d*push*bend];
}

function leg(ctx,p,i,coat) {
  const foot=p.feet[i],hip=[(i?3:-3)+p.lean*.36,-27+p.dip],k=knee(hip,foot,1);
  limb(ctx,hip,k,3.8,2.5,coat);
  limb(ctx,k,foot,2.6,1.4,p.stockings?.[i] ?? "#6d6356");
  polygon(ctx,[[foot[0]-2,foot[1]-2],[foot[0]+1,foot[1]-2.3],
    [foot[0]+5,foot[1]-.6],[foot[0]+4.6,foot[1]+.6],[foot[0]-2,foot[1]+.6]],"#39312f");
}

function arm(ctx,p,i,color,edge) {
  const shoulder=[p.lean+(i?4:-4),-45+p.dip],w=p.hands[i];
  const elbow=knee(shoulder,w,-1);
  limb(ctx,shoulder,elbow,3.7,2.6,color);
  limb(ctx,elbow,w,2.6,1.7,color);
  stroke(ctx,[[w[0]-1.4,w[1]-2],[w[0]+1.4,w[1]-1.6]],edge,1.3);
  oval(ctx,...w,2.1,1.45,"#b39174");
}

function head(ctx,p,colors) {
  const [,edge,hair,hat]=colors;
  ctx.save();ctx.rotate(p.nod);
  polygon(ctx,[[-5.7,-.8],[-7,-8],[-4,-13],[2,-14],[5,-11],[5,-7],
    [8,-5.4],[5.7,-4.4],[6,-2],[3,.5],[1,5],[-3,5],[-3,1]],"#ad8c74","#795d50");
  if(hat==="wig") {
    oval(ctx,-3,-10,6,5,"#b8a594");oval(ctx,-5,-3,3.9,4.9,"#a99686");
    for (const [x,y] of [[-5,-12],[-6,-9],[-6.3,-5],[-5,-2]]) {
      stroke(ctx,[[x-1.6,y],[x-.5,y+.8],[x+1.2,y+.2]],"#d2c1aa",.8);
    }
    stroke(ctx,[[-4,0],[-8,6],[-9,9]],"#5b4b43",2);
  } else if(hat==="cap") polygon(ctx,[[-8,-7],[-7,-14],[-2,-16],[4,-15],[5,-10],[9,-8]],hair,edge);
  else if(hat==="bonnet") polygon(ctx,[[-4,1],[-10,-5],[-10,-12],[-5,-16],[3,-15],[6,-11],[2,-9],[-3,-10]],edge,hair);
  else if(hat==="tie") polygon(ctx,[[-9,-4],[-6,-14],[0,-16],[6,-12],[4,-9],[-5,-8],[-8,0],[-12,3]],hair,edge);
  else oval(ctx,-2,-10,7,4.5,hair);
  polygon(ctx,[[.3,-5.8],[3.2,-6.3],[5.4,-4.4],[4.4,-2.9],[1.3,-2.7]],"#ad7d64");
  stroke(ctx,[[-.7,-3.2],[.2,-1.8],[-.5,-.5]],"#7b5b4a",.65);
  stroke(ctx,[[2.2,-8.2],[4.4,-8.5],[5.1,-8.1]],"#44372f",.92);
  stroke(ctx,[[3.1,-.8],[5.35,-1]],"#755341",.67);
  if(p.jaw>.12)oval(ctx,5.4,-2,1.1,.5+1.7*p.jaw,"#47352e");
  ctx.restore();
}

function trim(ctx,skirt,hat,edge) {
  if(skirt){
    polygon(ctx,[[-7,-47],[-3,-49],[2,-46],[6,-48],[3,-40],[0,-41]],"#b6a28b");
    stroke(ctx,[[-7,-31],[-1,-30],[4,-32]],edge,1.6);
    for(const dx of [-3,0,3])stroke(ctx,[[dx,-29],[dx-1,-23],[dx-2,-12]],"#817062",.7);
  }
  if(hat==="wig") {
    polygon(ctx,[[-1,-47],[6,-47],[4,-35],[0,-33]],"#c2b094",edge);
    stroke(ctx,[[3,-31],[3,-22],[6,-19]],edge,1.25);
  }
  if(!skirt)for(const y of [-42,-38,-34])oval(ctx,1.4,y,.8,.7,edge);
}

function dress(ctx,p,colors) {
  const [wool,edge,,hat]=colors, skirt=["tie","bonnet"].includes(hat);
  ctx.save();ctx.translate(p.lean,p.dip);ctx.rotate(p.tilt);
  polygon(ctx,[[-8,-47],[-4,-51],[4,-50],[7,-45],[4,-31],
    [skirt?13:8,skirt?-6:-15],[1,skirt?-4:-19],[-12,skirt?-7:-16],[-9,-26]],wool,edge);
  stroke(ctx,[[-4,-47],[-2,-34],[-8,skirt?-8:-20]],edge,.75);
  polygon(ctx,[[-7,-43],[-5,-45],[-4,-31],[-8,skirt?-8:-20],[-10,skirt?-8:-17]],"#483b37");
  stroke(ctx,[[0,-48],[3,-44],[2,-37]],edge,.94);
  trim(ctx,skirt,hat,edge);
  ctx.translate(-.5,-49); head(ctx,p,colors);ctx.restore();
}

export function figure(ctx,p) {
  const colors=dyes[p.style];
  ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.facing*p.size,p.size);
  leg(ctx,p,0,"#433d3a");leg(ctx,p,1,colors[0]);
  arm(ctx,p,0,colors[0],colors[1]);dress(ctx,p,colors);arm(ctx,p,1,colors[0],colors[1]);
  ctx.restore();
}
