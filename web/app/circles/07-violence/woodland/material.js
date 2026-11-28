import { grain,path,stroke } from "../../../scenery/kit/material.js";
const plates=new Map();
export function cut(ctx,svg,tone,rim,texture){
  let p=plates.get(svg);
  if(!p){p=new Path2D(svg);plates.set(svg,p);}
  path(ctx,p,tone,rim);
  if(texture)grain(ctx,p,texture);
}
export function sleeve(ctx,[x,y],facing,soldier,scale,texture){
  ctx.save();ctx.translate(x,y);ctx.scale(facing*scale,scale);
  cut(ctx,"M-54-28Q-40-27-25-18L-8-12 -1-9 -5 0 -15-2Q-39-7-54-15Z",soldier?"#706856":"#83775f","#b1a286",texture);
  cut(ctx,"M-18-16-5-11 0-9 -4 1 -14-2Z",soldier?"#92856a":"#b2a289","#c1b195",texture);
  if(soldier)for(const n of [0,3,6])stroke(ctx,[[-17+n,-14+n*.33],[-16+n,-10+n*.33],[-18+n,-5+n*.33]],"#d3bfa0",.9);
  cut(ctx,"M-4-8Q1-7 4-6L12-8 13-7 8-4 17-5 18-4 11-2 18-2 18-1 9 1 3 2 -4 0Z","#a69175","#c1af93",texture);
  ctx.restore();
}
export function knot(ctx,p){
  stroke(ctx,[[p.x-13,p.y+6],[p.x-9,p.y],[p.x-7,p.y-5],[p.x,p.y-8],[p.x+6,p.y-4],[p.x+7,p.y+1],[p.x+3,p.y+5],[p.x-3,p.y+5],[p.x-9,p.y]],"#59483c",4.8);
  stroke(ctx,[[p.x-12,p.y+5],[p.x-8,p.y],[p.x-6,p.y-5],[p.x,p.y-7],[p.x+5,p.y-4],[p.x+6,p.y+1],[p.x+2,p.y+4],[p.x-3,p.y+4],[p.x-8,p.y]],"#b99a72",2.1);
}
// Painted profiles survive on the muslin lining of the fallen flat.
export function carrier(ctx,x,y,angle,texture){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha*=.79;
  cut(ctx,"M0 1Q-10-6-12-23L-14-32-11-36-10-46Q-9-57 1-57L9-54 12-48 11-43 14-40 11-38 11-34 7-31 9-27Q19-19 19-9L26 1Z","#756953","#a59676",texture);
  cut(ctx,"M-12-34Q-18-47-12-55L-6-59 1-58 6-56 10-52 9-48 3-49 -2-46 -3-37 -7-34Z","#ab9f80","#c0b18c",texture);
  cut(ctx,"M-10-34 -4-31 8-30 12-27 7-18-4-11-12-22Z","#8d8168","#baa98c",texture);
  stroke(ctx,[[5,-45],[9,-44],[10,-44]],"#605648",1.2);
  stroke(ctx,[[-6,-19],[-2,-10],[0,-4]],"#685d4c",1.1);ctx.restore();
}
