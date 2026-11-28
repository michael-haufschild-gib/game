import { card } from "./stock.js";
import { stroke } from "../../../cast/company/drawing.js";
import { paperTriangle } from "../../../engine/paper-triangle.js";
function strip(ctx,im,left,right,i,n){
  const a=i*im.width/n,b=(i+1)*im.width/n,h=im.height;
  const up=left.slice(0,2),down=left.slice(2),next=right.slice(0,2),end=right.slice(2);
  paperTriangle(ctx,im,[[a,0],[b,0],[a,h]],[up,next,down]);
  paperTriangle(ctx,im,[[b,0],[b,h],[a,h]],[next,end,down]);
}
function paperCut(ctx,nodes){
  const outline=[...nodes.map(n=>n.slice(0,2)),...nodes.toReversed().map(n=>n.slice(2))];
  ctx.beginPath();ctx.moveTo(...outline[0]);
  for(const q of outline.slice(1))ctx.lineTo(...q);
  ctx.closePath();ctx.fillStyle="#ada088";ctx.fill();
  for(const i of [3,4,5])stroke(ctx,[nodes[i].slice(0,2),nodes[i].slice(2)],"#48576a",1);
}
function wrists(ctx,nodes){
  const [x,y]=nodes.at(-1);
  ctx.save();ctx.translate(x,y);ctx.rotate(-.29);
  ctx.fillStyle="#465b71";ctx.fillRect(-6,-2.8,11,5.5);
  for(let i=-5;i<5;i+=1.8)stroke(ctx,[[i,-2.6],[i+1.2,2.4]],"#8e9ca2",.7);
  ctx.restore();
}
export function wetShirt(ctx,nodes){
  const image=card("shirt");
  if(image){
    for(let i=0;i<nodes.length-1;i++)strip(ctx,image,nodes[i],nodes[i+1],i,nodes.length-1);
  }else paperCut(ctx,nodes);
  wrists(ctx,nodes);
}
