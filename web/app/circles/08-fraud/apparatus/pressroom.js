import { leaf, knob } from "./outlines.js";
import { grain, linear, oval, path, rivet, stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";

const LEAF=new Path2D(leaf.svg);
const PAL=["#c2b491","#d4c6a5"];
const WORN=["#9d927b","#b4a88c"];
const KNOB=new Path2D(knob.svg);

export function desk(ctx,start,end,height,texture) {
  const [a,b]=[start,end];
  timber(ctx,[a+6,height+4],[a+9,419],7,texture);
  timber(ctx,[b-8,height+4],[b-13,419],7,texture);
  timber(ctx,[a+10,402],[a+34,height+6],4,texture);
  timber(ctx,[a-1,height],[b,height-1],8,texture);
  stroke(ctx,[[a+2,height-4],[b-2,height-6]],"#b59c7a",1);
}

export function sheet(ctx,p,texture,scale=1,stained=false){
  ctx.save();ctx.translate(p.x,p.y);ctx.scale(scale,scale);
  const [body,edge]=stained?WORN:PAL;
  path(ctx,LEAF,linear(ctx,[-20,-11],[20,12],[[0,edge],[.65,body],[1,"#9d9077"]]),edge);
  grain(ctx,LEAF,texture);
  stroke(ctx,[[-18,-10],[-14,-9],[-12,-11]],"#a89b7d",.7);
  stroke(ctx,[[13,8],[17,7],[19,9]],"#b1a285",.6);
  ctx.restore();
}

export function textLine(ctx,words,x,y,size,mirror=false){
  ctx.save();ctx.translate(x,y);ctx.scale(mirror?-1:1,1);
  ctx.fillStyle="#50483c";
  ctx.textAlign="center";ctx.font=`600 ${size}px Georgia,serif`;
  ctx.fillText(words,0,0);ctx.restore();
}

export function strokes(ctx,x,y,scale,ink="#655a4a"){
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  for(let r=0;r<3;r++){
    const dy=r*3.7;
    stroke(ctx,[[-13,dy],[-10,dy-1],[-9,dy+1],[-6,dy-1],[-5,dy+.5],[-2,dy],[1,dy-1],[2,dy+.6],[6,dy-1],[8,dy],[12-r,dy]],ink,.88);
  }
  ctx.restore();
}

export function witnesses(ctx,x,y,amt){
  ctx.save();ctx.translate(x,y);ctx.scale(amt,amt);
  stroke(ctx,[[-23,-2],[-18,4] ],"#51473d",1.3);
  stroke(ctx,[[-18,-2],[-23,4]],"#51473d",1.3);
  stroke(ctx,[[-14,4],[-12,-4]],"#655347",1.5);
  stroke(ctx,[[-7,2],[-3,-1],[1,0],[3,2],[0,3],[-4,4],[-7,2],[-9,0],[-9,4],[-7,2]],"#574c42",1);
  stroke(ctx,[[8,3],[9,-3],[14,2],[15,-4],[16,3],[21,-2],[23,2]],"#574c42",1.1);
  ctx.restore();
}

export function pin(ctx,p){
  ctx.save();ctx.translate(p.x,p.y);path(ctx,KNOB,"#89785f","#bba487");
  rivet(ctx,0,0,1.65);ctx.restore();
}

export function bar(ctx,p,colour="#b69675"){
  stroke(ctx,[[p.x-6,p.y+4],[p.x-1,p.y-2],[p.x+7,p.y-5]],"#514238",5.1);
  stroke(ctx,[[p.x-5,p.y+3],[p.x-1,p.y-2],[p.x+6,p.y-5]],colour,2.6);
}

export function ring(ctx,p,r=4){
  oval(ctx,p.x,p.y,r+1,r*.63+1,"#b8a589");
  oval(ctx,p.x,p.y,r-1.2,r*.63-1.1,"#4c4239");
}
