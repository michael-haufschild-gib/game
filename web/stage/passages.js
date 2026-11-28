import { grain, linear, oval, path, rivet, stroke } from "../rigging/material.js";
import { ironWheel, rope, timber } from "../rigging/workshop.js";

export function jamb(ctx,texture,height) {
  timber(ctx,[24,2],[24,-height-6],6,texture);
  timber(ctx,[-10,-height-2],[31,-height-3],5,texture);
  ironWheel(ctx,23,-height+2,0);
}
export function wicket(ctx,open,art) {
  const h=92;
  jamb(ctx,art.texture,h);
  ctx.save();ctx.translate(0,-open*(h+5));
  for(let i=0;i<5;i++){
    const x=6+i*3.1;
    stroke(ctx,[[x,-h+3],[x-.8,-5],[x+1,-1]],i%2?art.metal:"#312f29",1.8);
  }
  for(const y of [-h+10,-h*.54,-7]){
    stroke(ctx,[[4,y-1],[22,y]],art.edge,2.8);rivet(ctx,11,y,1.3);
  }
  ctx.restore();
  rope(ctx,[[12,-h-open*h],[14,-h-9],[26,-h-9],[31,-h+12+open*45]],1.8);
}
export function chain(ctx,open,art) {
  timber(ctx,[7,1],[7,-56],4.8,art.texture);
  timber(ctx,[43,1],[44,-52],4.8,art.texture);
  const left=[9,-51*(1-open)-2];
  const right=[41,-45*(1-open)-2];
  for(let i=0;i<12;i++){
    const t=i/11, x=left[0]*(1-t)+right[0]*t;
    const y=left[1]*(1-t)+right[1]*t+Math.sin(t*Math.PI)*(7+open*2);
    oval(ctx,x,y,2.2,i%2?1.1:2,art.edge);
    oval(ctx,x+.2,y,1.2,i%2?.44:1,"#282822");
  }
  rivet(ctx,7,-52,2.2);
}
export function rail(ctx,open,art) {
  timber(ctx,[22,1],[22,-51],6,art.texture);
  ctx.save();ctx.translate(22,-43);ctx.rotate(open*1.47);
  timber(ctx,[-3,0],[-34,-2],6.3,art.texture);
  stroke(ctx,[[-27,-2],[-25,0]],art.edge,1.5);
  ctx.restore();rivet(ctx,22,-43,3.3);
  rope(ctx,[[22,-45],[29,-51],[33,-31-8*open]],1.7);
}
export function gauze(ctx,open,art) {
  const top=-104,end=-3-open*91;
  jamb(ctx,art.texture,105);
  const cloth=new Path2D();
  cloth.moveTo(-3,top);cloth.lineTo(25,top+1);cloth.lineTo(24,end-1);
  cloth.lineTo(17,end+2);cloth.lineTo(13,end-3);cloth.lineTo(6,end+1);cloth.lineTo(-2,end-2);cloth.closePath();
  path(ctx,cloth,linear(ctx,[-4,0],[27,0],[[0,art.dark],[.3,art.fabric],[.46,art.dark],[.77,art.fabric],[1,art.dark]]));
  grain(ctx,cloth,art.texture);
  stroke(ctx,[[3,top+2],[5,(top+end)*.5],[3,end-2]],art.edge,.72);
  stroke(ctx,[[20,top+3],[17,(top+end)*.5],[19,end-1]],art.edge,.62);
  rope(ctx,[[25,end-3],[28,top-3],[31,top-1],[34,-49-open*28]],1.2);
}
export function flat(ctx,open,art) {
  const width=22*(1-open)+2;
  ctx.save();ctx.translate(22,0);
  const door=new Path2D();
  door.moveTo(-width,-2);door.lineTo(-width-1,-78);door.quadraticCurveTo(-width*.5,-88,1,-84);
  door.lineTo(1,0);door.closePath();
  path(ctx,door,art.fabric,art.edge);grain(ctx,door,art.texture);
  for(let i=1;i<4;i++)stroke(ctx,[[-width*i/4,-77],[-width*i/4+1,-3]],art.dark,1);
  for(const y of [-67,-18])stroke(ctx,[[-width*.82,y],[-1,y-1]],art.metal,2.2);
  rivet(ctx,-width*.85,-42,1.8);
  ctx.restore();timber(ctx,[24,1],[24,-89],5,art.texture);
}
