import { grain, linear, oval, path, rivet, stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { brass, shoe } from "./layout.js";

const paths=new WeakMap();
export function cut(ctx,out,[x,y,angle=0],[ink,edge],texture){
  let shape=paths.get(out);
  if(!shape){shape=new Path2D(out.svg);paths.set(out,shape);}
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);path(ctx,shape,ink,edge);
  if(texture)grain(ctx,shape,texture);ctx.restore();
}
export function pane(ctx,x,y,w,h) {
  const glaze=linear(ctx,[x,y],[x+w,y+h],[[0,"#baa580"],[.45,"#8e8874"],[.77,"#aa9878"],[1,"#685e55"]]);
  ctx.fillStyle=glaze;ctx.fillRect(x,y,w,h);
  for(let i=0;i<9;i++){
    const a=x+5+i*(w-13)/9;
    stroke(ctx,[[a,y+8],[a+2,y+11],[a+1.4,y+26]],"rgba(218,209,176,.42)",1.1);
  }
}
export function rails(ctx,x,y,w,h,texture) {
  for(const xx of [x,x+w])timber(ctx,[xx,y+h],[xx+1,y],6.5,texture);
  timber(ctx,[x-4,y],[x+w+5,y-1],7.5,texture);timber(ctx,[x-4,y+h],[x+w+5,y+h-1],6,texture);
}
export function tally(ctx,p,texture){
  cut(ctx,brass,[p.x,p.y,p.state===1?-.17:0],["#ae8c58","#ddc99a"],texture);
  stroke(ctx,[[p.x-5,p.y-1],[p.x-4,p.y+2],[p.x-2,p.y-3]],"#6c5849",1.15);
  rivet(ctx,p.x+5,p.y-1,1);
}
export function oldShoes(ctx,x,y,texture){
  cut(ctx,shoe,[x-5,y,-.08],["#4e4237","#ac8f69"],texture);
  cut(ctx,shoe,[x+7,y+4,.11],["#6b4938","#bf9e75"],texture);
  for(const off of [-5,7])stroke(ctx,[[x+off-6,y-4],[x+off-3,y-1],[x+off,y-3]],"#a89d7e",1.2);
}
export function salt(ctx,at){
  for(const f of [[-7,-1],[-5,.5],[-3,1],[-.5,-.8],[2,.3],[4,-1.4],[6,-2.4]]){
    oval(ctx,at.x+f[0],at.y+f[1],1.45,.85,"#e8dcc0");
  }
}
