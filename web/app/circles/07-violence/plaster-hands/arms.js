import { line } from "../../../scenery/kit/contact-surfaces.js";
import { grain,path,stroke } from "../../../scenery/kit/material.js";
import { trunk } from "../apparatus/outlines.js";
import { handCast,register,stagePoint } from "./registration.js";

function wire(tree,p) {
  const i=p.id-6,start=[tree.x,tree.y-55+3*i],end=stagePoint(p,handCast(p).wrist);
  const centre=[start[0]+(end[0]-start[0])*.47,start[1]+(end[1]-start[1])*.48-8+4*i];
  return {main:[start,centre,[end[0]-6,end[1]-3],end],
    twig:[centre,[centre[0]-8,centre[1]-10],[centre[0]-8,centre[1]-16]],bore:5.4-i*.45};
}
export function branchDistance(tree,p,point){
  const w=wire(tree,p);
  return Math.min(line(point,w.main,w.bore),line(point,w.twig,.9));
}
export function wireArm(ctx,tree,p,shadow){
  const w=wire(tree,p),ink=shadow?"#3c322e":"#665044";
  stroke(ctx,w.main,ink,w.bore);stroke(ctx,w.twig,ink,.9);
  if(!shadow)stroke(ctx,w.main.map(([x,y])=>[x-.5,y-.65]),"#aa9275",1.15);
}
const fallback=new WeakMap();
function borrowedShape(shape){
  if(!fallback.has(shape))fallback.set(shape,new Path2D(shape.svg));
  return fallback.get(shape);
}
export function bole(ctx,tree,texture,shadow){
  ctx.save();ctx.translate(tree.x,tree.y);const wood=borrowedShape(trunk);
  if(shadow){ctx.fillStyle="#3c322e";ctx.fill(wood);}
  else{
    path(ctx,wood,"#56473d","#ae9275");grain(ctx,wood,texture);
    stroke(ctx,[[-5,-3],[-2,-21],[2,-46],[1,-65],[-7,-82]],"#a68b70",1.45);
  }
  ctx.restore();
}
function traces(c,p){
  if(p.id===6){
    for(const dy of [-11,-1,9,19])stroke(c,[[48,178+dy],[61,183+dy],[71,187+dy]],"#766757",4);
  }else if(p.id===7){
    stroke(c,[[48,55],[51,45],[57,42],[61,47]],"#746752",4.4);
    stroke(c,[[59,66],[65,53],[70,50]],"#82735d",3.8);
  }else{
    stroke(c,[[183,52],[188,58],[193,57]],"#8c7e69",3.1);
  }
}
export function plaster(ctx,p,stock,shadow){
  const s=handCast(p);
  ctx.save();register(ctx,p);
  if(stock)ctx.drawImage(shadow?stock.shade:stock.image,256*(p.id-6),0,256,256,0,0,256,256);
  else{
    ctx.fillStyle=shadow?"#3c322e":"#b8a994";ctx.fill(borrowedShape(s.shape));
    if(!shadow)traces(ctx,p);
  }
  ctx.restore();
}
